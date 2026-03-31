import React, { useState, useEffect } from 'react';
import { db, storage, collection, addDoc, serverTimestamp, onSnapshot, query, where, orderBy, deleteDoc, doc, ref, uploadBytes, uploadBytesResumable, getDownloadURL, deleteObject } from '../firebase';
import { Photo } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Image as ImageIcon, Trash2, Upload, Plus, X } from 'lucide-react';

interface PhotoManagerProps {
  category: 'homepage_hero' | 'executives' | 'org_chart';
  title: string;
}

const PhotoManager: React.FC<PhotoManagerProps> = ({ category, title }) => {
  const { profile } = useAuth();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPhoto, setNewPhoto] = useState({ title: '', description: '' });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, [file]);

  useEffect(() => {
    const q = query(
      collection(db, 'photos'),
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const photoData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Photo[];
      setPhotos(photoData);
    });

    return () => unsubscribe();
  }, [category]);

  if (profile?.role !== 'admin') return null;

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !newPhoto.title) return;

    if (!storage) {
      alert('Firebase Storage가 설정되지 않았습니다. 관리자에게 문의하세요.');
      return;
    }

    setUploading(true);
    setProgress(0);
    
    try {
      const fileName = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `photos/${category}/${fileName}`);
      
      console.log('Starting upload to:', storageRef.fullPath);

      // Use uploadBytes for a simpler, more direct upload
      // This often bypasses some issues with resumable uploads in certain environments
      try {
        const snapshot = await uploadBytes(storageRef, file);
        console.log('Upload successful with uploadBytes');
        const url = await getDownloadURL(snapshot.ref);
        
        await addDoc(collection(db, 'photos'), {
          url,
          title: newPhoto.title,
          description: newPhoto.description,
          category,
          createdAt: serverTimestamp(),
        });

        setNewPhoto({ title: '', description: '' });
        setFile(null);
        setIsAdding(false);
        setUploading(false);
        setProgress(0);
        alert('사진이 성공적으로 업로드되었습니다.');
      } catch (simpleError: any) {
        console.error('Simple upload failed, trying resumable...', simpleError);
        
        // Fallback to resumable if simple fails (though usually it's the other way around)
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(p);
          }, 
          (error) => {
            console.error('Resumable upload error:', error);
            let msg = '업로드 실패: ';
            if (error.code === 'storage/unauthorized') {
              msg += '권한이 없습니다. Storage Rules를 확인하세요.';
            } else if (error.code === 'storage/retry-limit-exceeded') {
              msg += '네트워크 오류 또는 CORS 설정 문제입니다.';
            } else {
              msg += error.message;
            }
            alert(msg);
            setUploading(false);
            setProgress(0);
          }, 
          async () => {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            await addDoc(collection(db, 'photos'), {
              url,
              title: newPhoto.title,
              description: newPhoto.description,
              category,
              createdAt: serverTimestamp(),
            });

            setNewPhoto({ title: '', description: '' });
            setFile(null);
            setIsAdding(false);
            setUploading(false);
            setProgress(0);
            alert('사진이 성공적으로 업로드되었습니다.');
          }
        );
      }
    } catch (error: any) {
      console.error('Error initiating upload:', error);
      alert('업로드 시작 중 오류가 발생했습니다. 파일 형식을 확인해 주세요.');
      setUploading(false);
    }
  };

  const handleDelete = async (photo: Photo) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;

    try {
      // Delete from Storage
      const storageRef = ref(storage, photo.url);
      await deleteObject(storageRef).catch(err => console.warn('Storage delete failed:', err));

      // Delete from Firestore
      await deleteDoc(doc(db, 'photos', photo.id!));
    } catch (error) {
      console.error('Error deleting photo:', error);
      alert('사진 삭제 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <ImageIcon className="text-[#3d71b5] mr-2" size={24} />
          <h3 className="text-xl font-black text-gray-900">{title} 관리</h3>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center px-4 py-2 bg-primary text-white rounded-xl font-bold hover:opacity-90 transition-all"
        >
          {isAdding ? <X size={20} /> : <Plus size={20} />}
          <span className="ml-2">{isAdding ? '취소' : '사진 추가'}</span>
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleUpload} className="mb-8 p-6 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">제목</label>
                <input
                  type="text"
                  value={newPhoto.title}
                  onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                  placeholder="사진 제목을 입력하세요"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">설명 (선택)</label>
                <textarea
                  value={newPhoto.description}
                  onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none h-24"
                  placeholder="사진에 대한 설명을 입력하세요"
                />
              </div>
            </div>
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl p-4 bg-white min-h-[200px]">
              {preview ? (
                <div className="relative w-full h-full flex flex-col items-center">
                  <img src={preview} alt="Preview" className="max-h-40 rounded-lg mb-2 object-contain" />
                  <p className="text-xs font-bold text-gray-500 mb-2 truncate max-w-[200px]">{file?.name}</p>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-red-500 text-xs font-bold hover:underline"
                  >
                    파일 제거
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center w-full py-8">
                  <Upload className="text-gray-400 mb-2" size={32} />
                  <span className="text-sm font-bold text-gray-500">사진 파일 선택</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
          <div className="mt-6 flex flex-col space-y-4">
            {uploading && (
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-primary h-2.5 rounded-full" 
                  style={{ width: `${Math.max(1, progress)}%` }}
                ></div>
                <p className="text-xs text-gray-500 mt-1 font-bold">업로드 중: {Math.round(progress)}%</p>
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={uploading || !file || !newPhoto.title}
                className="px-8 py-3 bg-primary text-white rounded-xl font-black disabled:opacity-50 hover:shadow-lg transition-all"
              >
                {uploading ? '업로드 중...' : '저장하기'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {photos.map((photo) => (
          <div key={photo.id} className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
            <img
              src={photo.url}
              alt={photo.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
              <p className="text-white text-xs font-bold mb-1 truncate w-full">{photo.title}</p>
              <button
                onClick={() => handleDelete(photo)}
                className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {photos.length === 0 && !isAdding && (
          <div className="col-span-full py-12 text-center text-gray-400 font-bold">
            등록된 사진이 없습니다.
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoManager;
