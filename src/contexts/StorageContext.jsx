import { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

const StorageContext = createContext();

export const StorageProvider = ({ children }) => {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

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
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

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
    } catch (err) {
      console.error(err.message);
    } finally {
      // This runs regardless of success or failure
      setLoading(false);
    }
  };

  return (
    <StorageContext.Provider value={{ files, loading, fetchFiles, uploadFile }}>
      {children}
    </StorageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStorage = () => useContext(StorageContext);