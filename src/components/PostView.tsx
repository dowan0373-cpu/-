import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, doc, getDoc, updateDoc, deleteDoc, handleFirestoreError, OperationType } from '../firebase';
import { Post } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { ArrowLeft, Edit, Trash2, User, Calendar, Eye, FileText, Share2 } from 'lucide-react';
import { cn } from '../lib/utils';

const PostView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      const fetchPost = async () => {
        try {
          const postDoc = await getDoc(doc(db, 'posts', id));
          if (postDoc.exists()) {
            const postData = { id: postDoc.id, ...postDoc.data() } as Post;
            setPost(postData);
            // Increment view count
            await updateDoc(doc(db, 'posts', id), {
              viewCount: (postData.viewCount || 0) + 1
            });
          }
          setLoading(false);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `posts/${id}`);
        }
      };
      fetchPost();
    }
  }, [id]);

  const handleDelete = async () => {
    if (!id || !window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      await deleteDoc(doc(db, 'posts', id));
      navigate(-1);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `posts/${id}`);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-40">
      <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#003366]"></div>
    </div>
  );

  if (!post) return (
    <div className="text-center py-40 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 max-w-4xl mx-auto my-10">
      <p className="text-gray-400 text-xl font-bold">게시글을 찾을 수 없습니다.</p>
      <button onClick={() => navigate(-1)} className="mt-6 text-[#003366] font-bold hover:underline">목록으로 돌아가기</button>
    </div>
  );

  const isAuthor = user?.uid === post.authorId;
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="max-w-5xl mx-auto p-10 bg-white min-h-screen shadow-2xl rounded-3xl my-10 border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between mb-12 border-b border-gray-100 pb-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-[#003366] transition-colors font-bold group"
        >
          <ArrowLeft className="mr-3 group-hover:-translate-x-1 transition-transform" size={24} />
          <span>목록으로</span>
        </button>
        <div className="flex space-x-3">
          {(isAuthor || isAdmin) && (
            <>
              <button
                onClick={() => navigate(`/write?category=${post.category}&id=${post.id}`)}
                className="flex items-center space-x-2 bg-blue-50 text-[#003366] px-6 py-3 rounded-xl font-bold hover:bg-blue-100 transition-all active:scale-95"
              >
                <Edit size={18} />
                <span>수정</span>
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center space-x-2 bg-red-50 text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-red-100 transition-all active:scale-95"
              >
                <Trash2 size={18} />
                <span>삭제</span>
              </button>
            </>
          )}
          <button className="p-3 rounded-xl bg-gray-50 text-gray-400 hover:text-[#003366] hover:bg-gray-100 transition-all">
            <Share2 size={20} />
          </button>
        </div>
      </div>

      <header className="mb-12">
        <div className="flex items-center space-x-3 mb-4">
          <span className="bg-[#003366] text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest">
            {post.category}
          </span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-400 font-mono text-sm">ID: {post.id?.slice(0, 8)}</span>
        </div>
        <h1 className="text-5xl font-black text-gray-900 leading-tight tracking-tighter mb-8">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-6 text-gray-500 bg-gray-50 p-6 rounded-2xl border border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-[#003366] flex items-center justify-center text-white font-bold">
              {post.authorName.charAt(0)}
            </div>
            <span className="font-bold text-gray-900">{post.authorName}</span>
          </div>
          <div className="h-4 w-px bg-gray-200"></div>
          <div className="flex items-center space-x-2">
            <Calendar size={18} className="text-gray-400" />
            <span className="font-mono">{format(post.createdAt.toDate(), 'yyyy-MM-dd HH:mm')}</span>
          </div>
          <div className="h-4 w-px bg-gray-200"></div>
          <div className="flex items-center space-x-2">
            <Eye size={18} className="text-gray-400" />
            <span className="font-mono">{post.viewCount || 0} views</span>
          </div>
        </div>
      </header>

      <div className="prose prose-xl max-w-none mb-16 text-gray-800 leading-relaxed font-medium whitespace-pre-wrap min-h-[400px]">
        {post.content}
      </div>

      {post.attachments && post.attachments.length > 0 && (
        <div className="border-t border-gray-100 pt-10 mt-10">
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center">
            <FileText className="mr-2" size={18} />
            첨부파일 ({post.attachments.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {post.attachments.map((url, index) => (
              <a
                key={index}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-[#003366] hover:bg-blue-50 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <FileText size={20} className="text-gray-400 group-hover:text-[#003366]" />
                </div>
                <span className="text-sm font-bold text-gray-600 group-hover:text-[#003366] truncate">
                  {url.split('/').pop() || `첨부파일 ${index + 1}`}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PostView;
