import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, setDoc, doc, serverTimestamp } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { User, Hash, AlertCircle } from 'lucide-react';

const CompleteProfile: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login');
      } else if (profile) {
        navigate('/');
      } else {
        setDisplayName(user.displayName || '');
      }
    }
  }, [user, profile, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const isAdmin = user.email === 'dowan0373@gmail.com' && user.emailVerified;
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        employeeId: employeeId,
        role: isAdmin ? 'admin' : 'guest',
        approved: isAdmin ? true : false,
        createdAt: serverTimestamp(),
      });
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError('프로필 설정에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
        <div>
          <h2 className="mt-6 text-center text-4xl font-black text-gray-900 tracking-tighter">
            추가 정보 입력
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            원활한 서비스 이용을 위해 이름과 사번을 입력해주세요
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center text-red-700">
            <AlertCircle className="mr-3" size={20} />
            <span className="text-sm font-bold">{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-4 text-gray-400" size={20} />
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-100 focus:border-[#003366] focus:ring-0 transition-all font-semibold"
                placeholder="이름"
              />
            </div>
            <div className="relative">
              <Hash className="absolute left-4 top-4 text-gray-400" size={20} />
              <input
                type="text"
                required
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-100 focus:border-[#003366] focus:ring-0 transition-all font-semibold"
                placeholder="사번"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-lg font-black rounded-xl text-white bg-[#003366] hover:bg-[#002244] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#003366] transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? '저장 중...' : '가입 완료'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
