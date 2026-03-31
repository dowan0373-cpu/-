import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, signOut } from '../firebase';
import { Clock, LogOut, MessageCircle } from 'lucide-react';

const PendingApproval: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 text-center">
        <div className="flex justify-center">
          <div className="bg-yellow-100 p-6 rounded-full">
            <Clock className="text-yellow-600" size={64} />
          </div>
        </div>
        
        <div>
          <h2 className="mt-6 text-3xl font-black text-gray-900 tracking-tighter">
            가입 승인 대기 중
          </h2>
          <p className="mt-4 text-gray-600 font-bold leading-relaxed">
            회원가입 신청이 정상적으로 접수되었습니다.<br />
            관리자가 이름과 사번을 확인한 후 승인 처리를 완료하면<br />
            모든 서비스를 이용하실 수 있습니다.
          </p>
        </div>

        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
          <div className="flex items-center justify-center text-[#003366] mb-2">
            <MessageCircle size={20} className="mr-2" />
            <span className="font-black">문의사항</span>
          </div>
          <p className="text-sm text-gray-600 font-medium">
            승인이 지연되거나 문의가 있으신 경우<br />
            지회 사무실로 연락 부탁드립니다.
          </p>
        </div>

        <div className="pt-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center py-4 px-4 border-2 border-gray-100 rounded-xl text-lg font-black text-gray-700 bg-white hover:bg-gray-50 transition-all active:scale-95"
          >
            <LogOut className="mr-3" size={20} />
            로그아웃 후 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

export default PendingApproval;
