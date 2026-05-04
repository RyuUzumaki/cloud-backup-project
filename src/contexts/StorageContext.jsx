import { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const StorageContext = createContext();

export const StorageProvider = ({ children }) => {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Fetch Files (Handles both Active and Trash views)
  const fetchFiles = useCallback(async (isTrash = false) => {
    if (!user) return;
    setLoading(true);
    try {
      let query = supabase
        .from('files')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (isTrash) {
        query = query.not('deleted_at', 'is', null);
      } else {
        query = query.is('deleted_at', null);
      }

      const { data, error } = await query;
      if (error) throw error;
      setFiles(data);
    } catch (err) {
      console.error("Fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // 2. Upload File
  const uploadFile = async (file) => {
    if (!user) return;
    setLoading(true);
    try {
      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage
        .from('user-backups')
        .upload(filePath, file);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase.from('files').insert({
        owner_id: user.id,
        file_name: file.name,
        storage_path: filePath,
        file_size_kb: Math.round(file.size / 1024),
      });

      if (dbError) throw dbError;
      await fetchFiles(false); 
    } finally {
      setLoading(false);
    }
  };

  // 3. Move to Trash (Soft Delete)
  const moveToTrash = async (fileId) => {
    try {
      const { error } = await supabase
        .from('files')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', fileId);
      
      if (error) throw error;
      // Refresh the active list immediately
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      console.error("Trash error:", err.message);
    }
  };

  // 4. Restore File
  const restoreFile = async (fileId) => {
    try {
      const { error } = await supabase
        .from('files')
        .update({ deleted_at: null })
        .eq('id', fileId);
      
      if (error) throw error;
      // Refresh the trash list immediately
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (err) {
      console.error("Restore error:", err.message);
    }
  };

  // 5. Download File (Generates a secure signed URL)
  const downloadFile = async (storagePath, fileName) => {
    try {
      const { data, error } = await supabase.storage
        .from('user-backups')
        .createSignedUrl(storagePath, 60); // Link valid for 60 seconds

      if (error) throw error;

      // Trigger browser download
      const link = document.createElement('a');
      link.href = data.signedUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download error:", err.message);
    }
  };

  return (
    <StorageContext.Provider value={{ 
      files, 
      loading, 
      fetchFiles, 
      uploadFile, 
      moveToTrash, 
      restoreFile, 
      downloadFile 
    }}>
      {children}
    </StorageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStorage = () => useContext(StorageContext);