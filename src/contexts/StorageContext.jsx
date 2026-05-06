import { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const StorageContext = createContext();

export const StorageProvider = ({ children }) => {
  const { user } = useAuth();

  // ─── State ────────────────────────────────────────────────────────────────
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null); // null = root directory
  const [loading, setLoading] = useState(false);
  const [globalStorageKb, setGlobalStorageKb] = useState(0); // Account-wide quota
  const [breadcrumbs, setBreadcrumbs] = useState([{ id: null, name: 'Home' }]);
  const [logs, setLogs] = useState([]);

  // ─── Quota ────────────────────────────────────────────────────────────────

  // Calculates total storage used across ALL files (including trash) for the
  // current user. Called after any operation that changes file sizes.
  const updateGlobalStorage = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('files')
        .select('file_size_kb')
        .eq('owner_id', user.id);

      if (error) throw error;
      const total = data.reduce((acc, f) => acc + (f.file_size_kb || 0), 0);
      setGlobalStorageKb(total);
    } catch (err) {
      console.error("Quota fetch error:", err.message);
    }
  }, [user]);

  // ─── Fetch ────────────────────────────────────────────────────────────────

  // Fetches files and folders for the current view.
  // Pass isTrash=true to fetch the trash view (files only, no folders).
  // Pass isTrash=false (default) to fetch the active directory view.
  const fetchFiles = useCallback(async (isTrash = false) => {
    if (!user) return;
    setLoading(true);
    try {
      // Folders are only relevant in the active (non-trash) view
      if (!isTrash) {
        let folderQuery = supabase
          .from('folders')
          .select('*')
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false });

        // Scope folders to the current directory
        if (currentFolder) folderQuery = folderQuery.eq('parent_id', currentFolder);
        else folderQuery = folderQuery.is('parent_id', null);

        const { data: folderData, error: folderError } = await folderQuery;
        if (folderError) throw folderError;
        setFolders(folderData);
      }

      // Build the file query, scoped by trash status and current folder
      let fileQuery = supabase
        .from('files')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (isTrash) {
        // Trash: show only soft-deleted files, regardless of folder
        fileQuery = fileQuery.not('deleted_at', 'is', null);
      } else {
        // Active: show only non-deleted files in the current folder
        fileQuery = fileQuery.is('deleted_at', null);
        if (currentFolder) fileQuery = fileQuery.eq('folder_id', currentFolder);
        else fileQuery = fileQuery.is('folder_id', null);
      }

      const { data: fileData, error: fileError } = await fileQuery;
      if (fileError) throw fileError;
      setFiles(fileData);

      // Refresh quota on every fetch to keep the widget accurate
      await updateGlobalStorage();
    } catch (err) {
      console.error("Fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user, currentFolder, updateGlobalStorage]);

  // Fetches the 10 most recent activity logs for the current user
  const fetchLogs = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error("Fetch logs error:", err.message);
    }
  }, [user]);

  // Helper to record activity
  const logActivity = async (action, fileName, details = "") => {
    if (!user) return;
    try {
      await supabase.from('activity_logs').insert({
        owner_id: user.id,
        action_type: action,
        file_name: fileName,
        details: details
      });

      await fetchLogs(); // Refresh logs after recording a new activity
    } catch (err) {
      console.error("Logging failed:", err.message);
    }
  };

  // ─── Folders ──────────────────────────────────────────────────────────────

  // Creates a new folder inside the current directory, then refreshes the view.
  const createFolder = async (name) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('folders').insert({
        owner_id: user.id,
        name: name,
        parent_id: currentFolder,
      });
      if (error) throw error;
      
      logActivity('CREATE', name, 'Created new folder');
      await fetchFiles(false);
    } catch (err) {
      console.error("Create folder error:", err.message);
    }
  };

  // Deletes a folder and everything inside it (handled by SQL CASCADE)
  const deleteFolder = async (folderId) => {
    if (!user) return;
    try {
      const folderToDelete = folders.find(f => f.id === folderId);
      
      const { error } = await supabase.from('folders').delete().eq('id', folderId);
      if (error) throw error;
      
      if (folderToDelete) {
        logActivity('DELETE', folderToDelete.name, 'Deleted folder and its contents');
      }
      
      // Quota might have changed if files were inside the deleted folder
      await updateGlobalStorage();
      await fetchFiles(false);
    } catch (err) {
      console.error("Delete folder error:", err.message);
    }
  };

  // Navigates into a folder or back to root. Also manages the breadcrumb trail.
  const navigateToFolder = (folder) => {
    if (folder === null) {
      // Jumping back to Root
      setCurrentFolder(null);
      setBreadcrumbs([{ id: null, name: 'Home' }]);
    } else {
      setCurrentFolder(folder.id);
      // Check if we are already in the breadcrumbs (navigating backwards)
      const index = breadcrumbs.findIndex(b => b.id === folder.id);
      if (index !== -1) {
        // Cut off everything after this folder
        setBreadcrumbs(breadcrumbs.slice(0, index + 1));
      } else {
        // Add new folder to the end of the trail
        setBreadcrumbs([...breadcrumbs, { id: folder.id, name: folder.name }]);
      }
    }
  };

  // ─── Upload ───────────────────────────────────────────────────────────────

  // Uploads a file to Supabase Storage, then inserts a metadata record in the
  // database scoped to the current folder. Refreshes the view on success.
  const uploadFile = async (file) => {
    if (!user) return;
    setLoading(true);
    try {
      const filePath = `${user.id}/${Date.now()}_${file.name}`;

      // Step 1: Upload the binary to storage
      const { error: storageError } = await supabase.storage
        .from('user-backups')
        .upload(filePath, file);
      if (storageError) throw storageError;

      // Step 2: Insert the file metadata into the database
      const { error: dbError } = await supabase.from('files').insert({
        owner_id: user.id,
        file_name: file.name,
        storage_path: filePath,
        file_size_kb: Math.round(file.size / 1024),
        folder_id: currentFolder,
      });
      if (dbError) throw dbError;

      logActivity('UPLOAD', file.name);

      await fetchFiles(false);
    } catch (err) {
      console.error("Upload error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Move ─────────────────────────────────────────────────────────────────

  // Moves a file to a target folder (used by drag-and-drop).
  // Optimistically removes the file from the current view after moving.
  const moveFile = async (fileId, targetFolderId) => {
    if (!user) return;
    try {
      const fileToMove = files.find(f => f.id === fileId);
      
      const { error } = await supabase
        .from('files')
        .update({ folder_id: targetFolderId })
        .eq('id', fileId);
      if (error) throw error;

      if (fileToMove) {
        logActivity('MOVE', fileToMove.file_name, 'Moved to another folder');
      }

      // Remove from current view immediately for a responsive UI
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      console.error("Move file error:", err.message);
    }
  };

  // ─── Trash ────────────────────────────────────────────────────────────────

  // Soft-deletes a file by setting deleted_at. The file remains in storage
  // and the database but is hidden from the active view.
  const moveToTrash = async (fileId) => {
    if (!user) return;
    try {
      const fileToTrash = files.find(f => f.id === fileId);
      
      const { error } = await supabase
        .from('files')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', fileId);
      if (error) throw error;

      if (fileToTrash) {
        logActivity('TRASH', fileToTrash.file_name);
      }

      // Note: no quota update needed — trashed files still count toward storage
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      console.error("Trash error:", err.message);
    }
  };

  // Restores a soft-deleted file by clearing deleted_at.
  const restoreFile = async (fileId) => {
    if (!user) return;
    try {
      const fileToRestore = files.find(f => f.id === fileId);
      
      const { error } = await supabase
        .from('files')
        .update({ deleted_at: null })
        .eq('id', fileId);
      if (error) throw error;

      if (fileToRestore) {
        logActivity('RESTORE', fileToRestore.file_name);
      }

      // Note: no quota update needed — the file size hasn't changed
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      console.error("Restore error:", err.message);
    }
  };

  // Permanently deletes a single file from both storage and the database.
  const deletePermanently = async (fileId, storagePath) => {
    if (!user) return;
    try {
      const fileToDelete = files.find(f => f.id === fileId);
      
      // Step 1: Remove binary from storage
      const { error: storageError } = await supabase.storage
        .from('user-backups')
        .remove([storagePath]);
      if (storageError) throw storageError;

      // Step 2: Remove metadata from database
      const { error: dbError } = await supabase
        .from('files')
        .delete()
        .eq('id', fileId);
      if (dbError) throw dbError;

      if (fileToDelete) {
        logActivity('PERMANENT_DELETE', fileToDelete.file_name);
      }

      setFiles(prev => prev.filter(f => f.id !== fileId));

      // Quota changes after permanent deletion — update the widget
      await updateGlobalStorage();
    } catch (err) {
      console.error("Permanent delete error:", err.message);
    }
  };

  // Permanently deletes ALL trashed files for the current user.
  // Fetches trashed files directly from the DB to avoid relying on local state,
  // which may not contain trashed files if the user is in the active view.
  const emptyTrash = async () => {
    if (!user) return;
    try {
      // Fetch trashed files fresh from the DB — do not use local `files` state
      const { data: trashedFiles, error: fetchError } = await supabase
        .from('files')
        .select('id, storage_path')
        .eq('owner_id', user.id)
        .not('deleted_at', 'is', null);
      if (fetchError) throw fetchError;
      if (trashedFiles.length === 0) return;

      const storagePaths = trashedFiles.map(f => f.storage_path);
      const fileIds = trashedFiles.map(f => f.id);

      // Step 1: Bulk-remove binaries from storage
      const { error: storageError } = await supabase.storage
        .from('user-backups')
        .remove(storagePaths);
      if (storageError) throw storageError;

      // Step 2: Bulk-remove metadata records from database
      const { error: dbError } = await supabase
        .from('files')
        .delete()
        .in('id', fileIds);
      if (dbError) throw dbError;

      logActivity('EMPTY_TRASH', 'All trashed files');

      setFiles([]);

      // Quota changes after emptying trash — update the widget
      await updateGlobalStorage();
    } catch (err) {
      console.error("Empty trash error:", err.message);
    }
  };

  // ─── Download & URLs ──────────────────────────────────────────────────────

  // Generates a short-lived signed URL (60s) and triggers a browser download.
  const downloadFile = async (storagePath, fileName) => {
    if (!user) return;
    try {
      const { data, error } = await supabase.storage
        .from('user-backups')
        .createSignedUrl(storagePath, 60);
      if (error) throw error;

      // Programmatically click a temporary anchor to trigger the download
      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      logActivity('DOWNLOAD', fileName);
    } catch (err) {
      console.error("Download error:", err.message);
    }
  };

  // Generates a medium-lived signed URL (1 hour) for in-app file preview.
  const getFileUrl = async (storagePath) => {
    if (!user) return null;
    try {
      const { data, error } = await supabase.storage
        .from('user-backups')
        .createSignedUrl(storagePath, 3600);
      if (error) throw error;
      return data.signedUrl;
    } catch (err) {
      console.error("URL generation error:", err.message);
      return null;
    }
  };

  // Generates a long-lived signed URL (7 days) for sharing externally.
  const generateShareLink = async (storagePath) => {
    if (!user) return null;
    try {
      const { data, error } = await supabase.storage
        .from('user-backups')
        .createSignedUrl(storagePath, 604800); // 7 days in seconds
      if (error) throw error;
      return data.signedUrl;
    } catch (err) {
      console.error("Share link error:", err.message);
      return null;
    }
  };

  // ─── Provider ─────────────────────────────────────────────────────────────

  return (
    <StorageContext.Provider value={{
      // State
      files,
      folders,
      currentFolder,
      globalStorageKb,
      loading,
      breadcrumbs,
      logs,
      // Navigation
      setCurrentFolder,
      navigateToFolder,
      // Quota
      // CRUD
      createFolder,
      deleteFolder,
      uploadFile,
      moveFile,
      moveToTrash,
      restoreFile,
      deletePermanently,
      emptyTrash,
      // Fetch & URLs
      fetchFiles,
      fetchLogs,
      downloadFile,
      getFileUrl,
      generateShareLink,
    }}>
      {children}
    </StorageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStorage = () => useContext(StorageContext);