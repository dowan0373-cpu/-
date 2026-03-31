import React, { useEffect, useState } from 'react';
import { db, collection, query, where, orderBy, onSnapshot, Timestamp, handleFirestoreError, OperationType } from '../firebase';
import { Post } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Eye, Plus, FileText, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface BoardProps {
  category: string;
  title: string;
}

const Board: React.FC<BoardProps> = ({ category, title }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(
      collection(db, 'posts'),
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(postsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `posts/${category}`);
    });

    return () => unsubscribe();
  }, [category]);

  const isPublicCategory = ['free', 'safety', 'council'].includes(category);
  const canWrite = isPublicCategory || profile?.role === 'admin';

  return (
    <div className="flex-1 p-8 bg-white min-h-screen">
      <div className="flex justify-between items-center mb-10 border-b-2 border-gray-100 pb-6">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center">
          <FileText className="mr-3 text-[#3d71b5]" size={32} />
          {title}
        </h1>
        {canWrite && (
          <button
            onClick={() => navigate(`/write?category=${category}`)}
            className="flex items-center space-x-2 bg-[#3d71b5] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#3d71b5]/90 transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <Plus size={20} />
            <span>글쓰기</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3d71b5]"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <p className="text-gray-400 text-lg">등록된 게시물이 없습니다.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 font-bold text-gray-700 text-sm uppercase tracking-wider w-16 text-center">번호</th>
                <th className="px-6 py-4 font-bold text-gray-700 text-sm uppercase tracking-wider">제목</th>
                <th className="px-6 py-4 font-bold text-gray-700 text-sm uppercase tracking-wider w-32 text-center">작성자</th>
                <th className="px-6 py-4 font-bold text-gray-700 text-sm uppercase tracking-wider w-32 text-center">날짜</th>
                <th className="px-6 py-4 font-bold text-gray-700 text-sm uppercase tracking-wider w-24 text-center">조회</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((post, index) => (
                <tr 
                  key={post.id} 
                  className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                  onClick={() => navigate(`/post/${post.id}`)}
                >
                  <td className="px-6 py-5 text-gray-400 text-center font-mono text-sm">
                    {posts.length - index}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center">
                      <span className="text-gray-900 font-semibold group-hover:text-[#3d71b5] transition-colors">
                        {post.title}
                      </span>
                      {post.attachments && post.attachments.length > 0 && (
                        <span className="ml-2 bg-[#3d71b5]/10 text-[#3d71b5] text-[10px] px-1.5 py-0.5 rounded font-bold">FILE</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-gray-600 text-center text-sm font-medium">
                    {post.authorName}
                  </td>
                  <td className="px-6 py-5 text-gray-400 text-center text-sm font-mono">
                    {format(post.createdAt.toDate(), 'yyyy-MM-dd')}
                  </td>
                  <td className="px-6 py-5 text-gray-400 text-center text-sm font-mono flex items-center justify-center space-x-1">
                    <Eye size={14} />
                    <span>{post.viewCount || 0}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Board;
