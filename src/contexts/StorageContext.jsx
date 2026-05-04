import { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const StorageContext = createContext();

export const StorageProvider = ({ children }) => {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]); 
  const [currentFolder, setCurrentFolder] = useState(null); 
  const [loading, setLoading] = useState(false);
  
  // NEW: State to hold absolute total storage across all folders and trash
  const [globalStorageKb, setGlobalStorageKb] = useState(0); 

  // NEW: Dedicated function to calculate accurate account-wide quota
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

  const fetchFiles = useCallback(async (isTrash = false) => {
    if (!user) return;
    setLoading(true);
    try {
      if (!isTrash) {
        let folderQuery = supabase.from('folders').select('*').eq('owner_id', user.id).order('created_at', { ascending: false });
        if (currentFolder) folderQuery = folderQuery.eq('parent_id', currentFolder);
        else folderQuery = folderQuery.is('parent_id', null);
        const { data: folderData, error: folderError } = await folderQuery;
        if (folderError) throw folderError;
        setFolders(folderData);
      }

      let fileQuery = supabase.from('files').select('*').eq('owner_id', user.id).order('created_at', { ascending: false });
      if (isTrash) {
        fileQuery = fileQuery.not('deleted_at', 'is', null);
      } else {
        fileQuery = fileQuery.is('deleted_at', null);
        if (currentFolder) fileQuery = fileQuery.eq('folder_id', currentFolder);
        else fileQuery = fileQuery.is('folder_id', null);
      }
      const { data: fileData, error: fileError } = await fileQuery;
      if (fileError) throw fileError;
      setFiles(fileData);

      // Trigger global quota update every time we fetch
      await updateGlobalStorage();
    } catch (err) {
      console.error("Fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user, currentFolder, updateGlobalStorage]); 

  const createFolder = async (name) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('folders').insert({ owner_id: user.id, name: name, parent_id: currentFolder });
      if (error) throw error;
      await fetchFiles(false);
    } catch (err) { console.error("Create folder error:", err.message); }
  };

  const uploadFile = async (file) => {
    if (!user) return;
    setLoading(true);
    try {
      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage.from('user-backups').upload(filePath, file);
      if (storageError) throw storageError;
      const { error: dbError } = await supabase.from('files').insert({
        owner_id: user.id, file_name: file.name, storage_path: filePath, file_size_kb: Math.round(file.size / 1024), folder_id: currentFolder
      });
      if (dbError) throw dbError;
      await fetchFiles(false); 
    } finally { setLoading(false); }
  };

  const moveFile = async (fileId, targetFolderId) => {
    try {
      const { error } = await supabase.from('files').update({ folder_id: targetFolderId }).eq('id', fileId);
      if (error) throw error;
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) { console.error("Move file error:", err.message); }
  };

  const moveToTrash = async (fileId) => {
    try {
      const { error } = await supabase.from('files').update({ deleted_at: new Date().toISOString() }).eq('id', fileId);
      if (error) throw error;
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) { console.error("Trash error:", err.message); }
  };

  const restoreFile = async (fileId) => {
    try {
      const { error } = await supabase.from('files').update({ deleted_at: null }).eq('id', fileId);
      if (error) throw error;
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) { console.error("Restore error:", err.message); }
  };

  const deletePermanently = async (fileId, storagePath) => {
    try {
      const { error: storageError } = await supabase.storage.from('user-backups').remove([storagePath]);
      if (storageError) throw storageError;
      const { error: dbError } = await supabase.from('files').delete().eq('id', fileId);
      if (dbError) throw dbError;
      setFiles(prev => prev.filter(f => f.id !== fileId));
      
      // Update global quota after permanent deletion
      await updateGlobalStorage();
    } catch (err) { console.error("Permanent delete error:", err.message); }
  };

  const emptyTrash = async () => {
    try {
      const trashedFiles = files.filter(f => f.deleted_at !== null);
      if (trashedFiles.length === 0) return;
      const storagePaths = trashedFiles.map(f => f.storage_path);
      const fileIds = trashedFiles.map(f => f.id);
      const { error: storageError } = await supabase.storage.from('user-backups').remove(storagePaths);
      if (storageError) throw storageError;
      const { error: dbError } = await supabase.from('files').delete().in('id', fileIds);
      if (dbError) throw dbError;
      setFiles(prev => prev.filter(f => f.deleted_at === null));
      
      // Update global quota after emptying trash
      await updateGlobalStorage();
    } catch (err) { console.error("Empty trash error:", err.message); }
  };

  const downloadFile = async (storagePath, fileName) => {
    try {
      const { data, error } = await supabase.storage.from('user-backups').createSignedUrl(storagePath, 60);
      if (error) throw error;
      const link = document.createElement('a');
      link.href = data.signedUrl; link.setAttribute('download', fileName);
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    } catch (err) { console.error("Download error:", err.message); }
  };

  const getFileUrl = async (storagePath) => {
    try {
      const { data, error } = await supabase.storage.from('user-backups').createSignedUrl(storagePath, 3600);
      if (error) throw error;
      return data.signedUrl;
    } catch (err) { console.error("URL generation error:", err.message); return null; }
  };

  const generateShareLink = async (storagePath) => {
    try {
      const { data, error } = await supabase.storage.from('user-backups').createSignedUrl(storagePath, 604800); 
      if (error) throw error;
      return data.signedUrl;
    } catch (err) { console.error("Share link error:", err.message); return null; }
  };

  return (
    <StorageContext.Provider value={{ 
      files, folders, currentFolder, setCurrentFolder, createFolder, moveFile,
      loading, fetchFiles, uploadFile, moveToTrash, restoreFile, downloadFile,
      deletePermanently, emptyTrash, getFileUrl, generateShareLink,
      globalStorageKb // EXPORT THE NEW STATE
    }}>
      {children}
    </StorageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStorage = () => useContext(StorageContext);