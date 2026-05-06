import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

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

  useEffect(() => {
    // Wrap the call in an async function to satisfy strict ESLint rules
    const initializeQuota = async () => {
      if (user) {
        await updateGlobalStorage();
      }
    };

    initializeQuota();
  }, [user, updateGlobalStorage]);

  // ─── Fetch ────────────────────────────────────────────────────────────────

  // Fetches files and folders for the current view.
  // Pass isTrash=true to fetch the trash view (files only, no folders).
  // Pass isTrash=false (default) to fetch the active directory view.
  const fetchFiles = useCallback(async (isTrash = false) => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Prepare Folder Query (Skip if in trash)
      let folderQuery = null;
      if (!isTrash) {
        folderQuery = supabase
          .from('folders')
          .select('*')
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false });

        if (currentFolder) folderQuery = folderQuery.eq('parent_id', currentFolder);
        else folderQuery = folderQuery.is('parent_id', null);
      }

      // 2. Prepare File Query
      let fileQuery = supabase
        .from('files')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (isTrash) {
        fileQuery = fileQuery.not('deleted_at', 'is', null);
      } else {
        fileQuery = fileQuery.is('deleted_at', null);
        if (currentFolder) fileQuery = fileQuery.eq('folder_id', currentFolder);
        else fileQuery = fileQuery.is('folder_id', null);
      }

      // 3. Execute both queries SIMULTANEOUSLY (Massive speed boost)
      const [folderRes, fileRes] = await Promise.all([
        folderQuery ? folderQuery : Promise.resolve({ data: [] }),
        fileQuery
      ]);

      if (folderRes.error) throw folderRes.error;
      if (fileRes.error) throw fileRes.error;

      setFolders(folderRes.data);
      setFiles(fileRes.data);

    } catch (err) {
      toast.error("Failed to fetch files.");
      console.error("Fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user, currentFolder]);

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
      toast.success(`Folder "${name}" created`);
    } catch (err) {
      toast.error("Failed to create folder");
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
      
      await updateGlobalStorage();
      await fetchFiles(false);
      toast.success("Folder deleted");
    } catch (err) {
      toast.error("Failed to delete folder");
      console.error("Delete folder error:", err.message);
    }
  };

  // Navigates into a folder or back to root. Also manages the breadcrumb trail.
  const navigateToFolder = (folder) => {
    if (folder === null) {
      setCurrentFolder(null);
      setBreadcrumbs([{ id: null, name: 'Home' }]);
    } else {
      setCurrentFolder(folder.id);
      const index = breadcrumbs.findIndex(b => b.id === folder.id);
      if (index !== -1) {
        setBreadcrumbs(breadcrumbs.slice(0, index + 1));
      } else {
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

    const uploadProcess = (async () => {
      const filePath = `${user.id}/${Date.now()}_${file.name}`;

      // Step 1: Upload the binary to storage
      const { error: storageError } = await supabase.storage
        .from('user-backups')
        .upload(filePath, file);
      if (storageError) throw storageError;

      // Step 2: Insert metadata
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
      await updateGlobalStorage();
    })();

    toast.promise(uploadProcess, {
      loading: `Uploading ${file.name}...`,
      success: 'Upload complete!',
      error: 'Upload failed.',
    });

    try {
      await uploadProcess;
    } catch (err) {
      console.error("Upload error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── Move ─────────────────────────────────────────────────────────────────

  // Moves a file to a target folder (used by drag-and-drop).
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
        toast.success(`Moved ${fileToMove.file_name}`);
      }

      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      toast.error("Failed to move file");
      console.error("Move file error:", err.message);
    }
  };

  // ─── Trash ────────────────────────────────────────────────────────────────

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
        toast(`Moved ${fileToTrash.file_name} to Trash`, { icon: '🗑️' });
      }

      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      toast.error("Failed to trash file");
      console.error("Trash error:", err.message);
    }
  };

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
        toast.success('File restored');
      }

      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      toast.error("Failed to restore file");
      console.error("Restore error:", err.message);
    }
  };

  const deletePermanently = async (fileId, storagePath) => {
    if (!user) return;
    try {
      const fileToDelete = files.find(f => f.id === fileId);
      const { error: storageError } = await supabase.storage.from('user-backups').remove([storagePath]);
      if (storageError) throw storageError;

      const { error: dbError } = await supabase.from('files').delete().eq('id', fileId);
      if (dbError) throw dbError;

      if (fileToDelete) {
        logActivity('PERMANENT_DELETE', fileToDelete.file_name);
        toast.success("File permanently deleted");
      }

      setFiles(prev => prev.filter(f => f.id !== fileId));
      await updateGlobalStorage();
    } catch (err) {
      toast.error("Failed to delete file");
      console.error("Permanent delete error:", err.message);
    }
  };

  const emptyTrash = async () => {
    if (!user) return;
    try {
      const { data: trashedFiles } = await supabase
        .from('files')
        .select('id, storage_path')
        .eq('owner_id', user.id)
        .not('deleted_at', 'is', null);
        
      if (!trashedFiles || trashedFiles.length === 0) return;

      const storagePaths = trashedFiles.map(f => f.storage_path);
      const fileIds = trashedFiles.map(f => f.id);

      const { error: storageError } = await supabase.storage.from('user-backups').remove(storagePaths);
      if (storageError) throw storageError;

      const { error: dbError } = await supabase.from('files').delete().in('id', fileIds);
      if (dbError) throw dbError;

      logActivity('EMPTY_TRASH', 'All trashed files');
      setFiles([]);
      await updateGlobalStorage();
      toast.success("Trash emptied");
    } catch (err) {
      toast.error("Failed to empty trash");
      console.error("Empty trash error:", err.message);
    }
  };

  // ─── Download & URLs ──────────────────────────────────────────────────────

  const downloadFile = async (storagePath, fileName) => {
    if (!user) return;
    try {
      const { data, error } = await supabase.storage
        .from('user-backups')
        .createSignedUrl(storagePath, 60);
      if (error) throw error;

      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      logActivity('DOWNLOAD', fileName);
      toast.success('Downloading...');
    } catch (err) {
      toast.error("Failed to download file");
      console.error("Download error:", err.message);
    }
  };

  const getFileUrl = async (storagePath) => {
    if (!user) return null;
    try {
      const { data, error } = await supabase.storage.from('user-backups').createSignedUrl(storagePath, 3600);
      if (error) throw error;
      return data.signedUrl;
    } catch (err) {
      toast.error("Failed to load preview");
      console.error("URL generation error:", err.message);
      return null;
    }
  };

  const generateShareLink = async (storagePath) => {
    if (!user) return null;
    try {
      const { data, error } = await supabase.storage.from('user-backups').createSignedUrl(storagePath, 604800);
      if (error) throw error;
      return data.signedUrl;
    } catch (err) {
      toast.error("Failed to generate link");
      console.error("Share link error:", err.message);
      return null;
    }
  };

  return (
    <StorageContext.Provider value={{
      files, folders, currentFolder, globalStorageKb, loading, breadcrumbs, logs,
      setCurrentFolder, navigateToFolder, createFolder, deleteFolder, uploadFile,
      moveFile, moveToTrash, restoreFile, deletePermanently, emptyTrash,
      fetchFiles, fetchLogs, downloadFile, getFileUrl, generateShareLink,
    }}>
      {children}
    </StorageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStorage = () => useContext(StorageContext);