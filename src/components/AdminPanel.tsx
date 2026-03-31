import React, { useEffect, useState } from 'react';
import { db, collection, query, orderBy, onSnapshot, doc, updateDoc, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { ShieldCheck, UserCheck, UserX, UserPlus, Search, Filter, ShieldAlert, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import PhotoManager from './PhotoManager';

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'assets'>('users');
  const { profile } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as unknown as UserProfile[];
      setUsers(usersData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => unsubscribe();
  }, []);

  const toggleApproval = async (userId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        approved: !currentStatus
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const changeRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  };

  if (profile?.role !== 'admin') return (
    <div className="flex flex-col items-center justify-center py-40 bg-red-50 rounded-3xl border-2 border-dashed border-red-200 max-w-4xl mx-auto my-10 p-10">
      <ShieldAlert size={64} className="text-red-500 mb-6 animate-bounce" />
      <h1 className="text-4xl font-black text-red-600 mb-4 tracking-tighter">접근 권한이 없습니다</h1>
      <p className="text-red-400 text-xl font-bold">관리자만 접근할 수 있는 페이지입니다.</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-10 bg-white min-h-screen shadow-2xl rounded-3xl my-10 border border-gray-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 border-b border-gray-100 pb-8 gap-6">
        <h1 className="text-4xl font-black text-gray-900 tracking-tighter flex items-center">
          <ShieldCheck className="mr-4 text-[#3d71b5]" size={40} />
          관리자 패널
        </h1>
        <div className="flex space-x-2 bg-gray-100 p-1.5 rounded-2xl self-start">
          <button
            onClick={() => setActiveTab('users')}
            className={cn(
              "flex items-center px-6 py-3 rounded-xl font-black transition-all",
              activeTab === 'users' ? "bg-white text-[#3d71b5] shadow-xl" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <UserPlus className="mr-2" size={20} />
            사용자 관리
          </button>
          <button
            onClick={() => setActiveTab('assets')}
            className={cn(
              "flex items-center px-6 py-3 rounded-xl font-black transition-all",
              activeTab === 'assets' ? "bg-white text-[#3d71b5] shadow-xl" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <ImageIcon className="mr-2" size={20} />
            이미지 관리
          </button>
        </div>
      </div>

      {activeTab === 'users' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">
          <h3 className="text-blue-400 text-xs font-black uppercase tracking-widest mb-2">총 사용자</h3>
          <p className="text-4xl font-black text-[#3d71b5]">{users.length}명</p>
        </div>
        <div className="bg-yellow-50 p-8 rounded-3xl border border-yellow-100">
          <h3 className="text-yellow-500 text-xs font-black uppercase tracking-widest mb-2">승인 대기</h3>
          <p className="text-4xl font-black text-yellow-600">{users.filter(u => !u.approved).length}명</p>
        </div>
        <div className="bg-green-50 p-8 rounded-3xl border border-green-100">
          <h3 className="text-green-500 text-xs font-black uppercase tracking-widest mb-2">정조합원</h3>
          <p className="text-4xl font-black text-green-600">{users.filter(u => u.approved).length}명</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-gray-100 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-8 py-5 font-black text-gray-400 text-xs uppercase tracking-widest">이름 / 이메일</th>
              <th className="px-8 py-5 font-black text-gray-400 text-xs uppercase tracking-widest text-center">권한</th>
              <th className="px-8 py-5 font-black text-gray-400 text-xs uppercase tracking-widest text-center">승인 상태</th>
              <th className="px-8 py-5 font-black text-gray-400 text-xs uppercase tracking-widest text-center">가입일</th>
              <th className="px-8 py-5 font-black text-gray-400 text-xs uppercase tracking-widest text-center">작업</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map((user) => (
              <tr key={user.uid} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-8 py-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#3d71b5] flex items-center justify-center text-white font-black text-xl shadow-md">
                      {user.displayName?.charAt(0) || user.email.charAt(0)}
                    </div>
                    <div>
                      <p className="font-black text-gray-900 text-lg leading-tight">{user.displayName || '이름 없음'}</p>
                      <p className="text-gray-400 font-mono text-xs">{user.email}</p>
                      <p className="text-[#3d71b5] font-black text-xs mt-1">사번: {user.employeeId}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6 text-center">
                  <select
                    value={user.role}
                    onChange={(e) => changeRole(user.uid, e.target.value)}
                    className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-600 focus:ring-2 focus:ring-[#3d71b5] outline-none"
                  >
                    <option value="guest">게스트</option>
                    <option value="user">사용자</option>
                    <option value="admin">관리자</option>
                  </select>
                </td>
                <td className="px-8 py-6 text-center">
                  <span className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm",
                    user.approved ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"
                  )}>
                    {user.approved ? '승인됨' : '대기중'}
                  </span>
                </td>
                <td className="px-8 py-6 text-center text-gray-400 font-mono text-xs">
                  {user.createdAt ? format(user.createdAt.toDate(), 'yyyy-MM-dd') : '-'}
                </td>
                <td className="px-8 py-6 text-center">
                  <button
                    onClick={() => toggleApproval(user.uid, user.approved)}
                    className={cn(
                      "flex items-center space-x-2 px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-md hover:shadow-lg mx-auto",
                      user.approved ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100"
                    )}
                  >
                    {user.approved ? <UserX size={16} /> : <UserCheck size={16} />}
                    <span>{user.approved ? '승인 취소' : '승인 하기'}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>
      ) : (
        <div className="space-y-12">
          <div className="bg-blue-50 p-8 rounded-[40px] border-2 border-blue-100">
            <PhotoManager category="homepage_hero" title="홈페이지 메인 사진" />
            <p className="text-sm text-blue-600 font-bold mt-4">
              * 가장 최근에 등록된 사진이 홈페이지 메인 배경으로 사용됩니다.
            </p>
          </div>
          <PhotoManager category="executives" title="임원소개" />
          <PhotoManager category="org_chart" title="조직도" />
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
