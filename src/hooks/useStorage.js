// import { useState, useCallback } from "react";
// import { supabase } from "../lib/supabaseClient";
// import { useAuth } from "../contexts/AuthContext";

// export const useStorage = () => {
//   const { user } = useAuth();
//   const [files, setFiles] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // Fetch files (can toggle between active files and the "Trash" bin)
//   const fetchFiles = useCallback(
//     async (isTrash = false) => {
//       if (!user) return;
//       setLoading(true);
//       setError(null);
//       try {
//         let query = supabase
//           .from("files")
//           .select("*")
//           .eq("owner_id", user.id)
//           .order("created_at", { ascending: false });

//         // The Soft-Delete Logic
//         if (isTrash) {
//           query = query.not("deleted_at", "is", null);
//         } else {
//           query = query.is("deleted_at", null);
//         }

//         const { data, error: fetchError } = await query;
//         if (fetchError) throw fetchError;

//         setFiles(data);
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [user],
//   );

//   // Upload a file to the bucket and record it in the database
//   const uploadFile = async (file) => {
//     if (!user) return;
//     setLoading(true);
//     setError(null);
//     try {
//       // 1. Upload to Storage Bucket
//       const filePath = `${user.id}/${Date.now()}_${file.name}`;
//       const { error: storageError } = await supabase.storage
//         .from("user-backups")
//         .upload(filePath, file);

//       if (storageError) throw storageError;

//       // 2. Insert Metadata into Database
//       const { error: dbError } = await supabase.from("files").insert({
//         owner_id: user.id,
//         file_name: file.name,
//         storage_path: filePath,
//         file_size_kb: Math.round(file.size / 1024),
//       });

//       if (dbError) throw dbError;

//       // 3. Refresh the active files list
//       await fetchFiles(false);
//     } catch (err) {
//       setError(err.message);
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Secure Download via Signed URL
//   const downloadFile = async (storagePath, fileName) => {
//     try {
//       const { data, error } = await supabase.storage
//         .from("user-backups")
//         .createSignedUrl(storagePath, 60); // Link dies in 60 seconds

//       if (error) throw error;

//       // Trigger browser download
//       const link = document.createElement("a");
//       link.href = data.signedUrl;
//       link.download = fileName;
//       link.target = "_blank";
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//     } catch (err) {
//       setError(err.message);
//     }
//   };

//   // Move to Trash (Soft Delete)
//   const moveToTrash = async (fileId) => {
//     try {
//       const { error } = await supabase
//         .from("files")
//         .update({ deleted_at: new Date().toISOString() })
//         .eq("id", fileId);

//       if (error) throw error;
//       await fetchFiles(false); // Refresh the active list to remove it from view
//     } catch (err) {
//       setError(err.message);
//     }
//   };

//   // Restore from Trash
//   const restoreFile = async (fileId) => {
//     try {
//       const { error } = await supabase
//         .from("files")
//         .update({ deleted_at: null })
//         .eq("id", fileId);

//       if (error) throw error;
//       await fetchFiles(true); // Refresh the trash list
//     } catch (err) {
//       setError(err.message);
//     }
//   };

//   return {
//     files,
//     loading,
//     error,
//     fetchFiles,
//     uploadFile,
//     downloadFile,
//     moveToTrash,
//     restoreFile,
//   };
// };
