import React, { useState, useEffect } from 'react';
import { db, collection, addDoc, updateDoc, doc, getDoc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Post } from '../types';
import { ArrowLeft, Save, X, FilePlus } from 'lucide-react';

const PostForm: React.FC = () => {
  const { user, profile } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const category = searchParams.get('category') || 'free';
  const postId = searchParams.get('id');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorPhone, setAuthorPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const isPublicCategory = ['free', 'safety', 'council'].includes(category);
  const needsContactInfo = ['safety', 'council'].includes(category);

  useEffect(() => {
    if (postId) {
      const fetchPost = async () => {
        try {
          const postDoc = await getDoc(doc(db, 'posts', postId));
          if (postDoc.exists()) {
            const postData = postDoc.data() as Post;
            setTitle(postData.title);
            setContent(postData.content);
            setAuthorName(postData.authorName);
            setAuthorPhone(postData.authorPhone || '');
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `posts/${postId}`);
        }
      };
      fetchPost();
    } else if (user && profile) {
      setAuthorName(profile.displayName || user.displayName || '');
    }
  }, [postId, user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !authorName.trim()) return;
    if (needsContactInfo && !authorPhone.trim()) return;

    setLoading(true);
    try {
      if (postId) {
        await updateDoc(doc(db, 'posts', postId), {
          title,
          content,
          authorName,
          authorPhone: needsContactInfo ? authorPhone : null,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'posts'), {
          title,
          content,
          authorId: user?.uid || null,
          authorName,
          authorPhone: needsContactInfo ? authorPhone : null,
          category,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          viewCount: 0,
        });
      }
      navigate(-1);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'posts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white min-h-screen shadow-xl rounded-2xl my-10 border border-gray-100">
      <div className="flex items-center justify-between mb-10 border-b border-gray-100 pb-6">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-[#3d71b5] transition-colors font-medium group"
        >
          <ArrowLeft className="mr-2 group-hover:-translate-x-1 transition-transform" size={24} />
          <span>뒤로가기</span>
        </button>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center">
          <FilePlus className="mr-3 text-[#3d71b5]" size={32} />
          {postId ? '게시글 수정' : '새 게시글 작성'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-widest ml-1">작성자 성함</label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="이름을 입력하세요"
              className="w-full px-6 py-4 rounded-xl border-2 border-gray-100 focus:border-[#3d71b5] focus:ring-0 transition-all font-semibold placeholder:text-gray-300"
              required
            />
          </div>
          {needsContactInfo && (
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-500 uppercase tracking-widest ml-1">전화번호</label>
              <input
                type="tel"
                value={authorPhone}
                onChange={(e) => setAuthorPhone(e.target.value)}
                placeholder="010-0000-0000"
                className="w-full px-6 py-4 rounded-xl border-2 border-gray-100 focus:border-[#3d71b5] focus:ring-0 transition-all font-semibold placeholder:text-gray-300"
                required
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-500 uppercase tracking-widest ml-1">제목</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목을 입력하세요"
            className="w-full px-6 py-4 rounded-xl border-2 border-gray-100 focus:border-[#3d71b5] focus:ring-0 transition-all text-xl font-semibold placeholder:text-gray-300"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-500 uppercase tracking-widest ml-1">내용</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="내용을 입력하세요"
            rows={15}
            className="w-full px-6 py-4 rounded-xl border-2 border-gray-100 focus:border-[#3d71b5] focus:ring-0 transition-all text-lg leading-relaxed placeholder:text-gray-300 resize-none"
            required
          />
        </div>

        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-100">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-8 py-4 rounded-xl font-bold text-gray-400 hover:bg-gray-50 transition-all active:scale-95"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-2 bg-[#3d71b5] text-white px-10 py-4 rounded-xl font-bold hover:bg-[#3d71b5]/90 transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={20} />
            <span>{loading ? '저장 중...' : '저장하기'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;
