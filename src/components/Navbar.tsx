import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';
import { signOut, auth } from '../firebase';

const Navbar: React.FC = () => {
  const { user, profile } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error('Logout failed:', err);
    }
  };

  const navItems = [
    { 
      name: '지회소개', 
      path: '/intro',
      subItems: [
        { name: '임원소개', path: '/intro/executives' },
        { name: '조직도', path: '/intro/organization' },
      ]
    },
    { name: '지회소식', path: '/news' },
    { name: '소통광장', path: '/community' },
    { name: '통합 자료실', path: '/archive' },
  ];

  return (
    <nav className="bg-primary/70 text-white shadow-lg sticky top-0 z-50 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center overflow-hidden shadow-inner group-hover:scale-105 transition-transform p-1">
                <img 
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3xIAFvo0AJx6WLMQyyzy9Qn3VZwt2CVUJ2g&s" 
                  alt="Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold leading-tight opacity-90">전국금속노동조합 현대중공업지부</span>  
                <span className="text-xl font-black tracking-tighter">현대건설기계지회</span>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex space-x-8 items-center">
            {navItems.map((item) => (
              <div key={item.path} className="relative group">
                <Link
                  to={item.path}
                  className={`text-lg font-medium hover:text-blue-400 transition-colors py-2 ${
                    location.pathname.startsWith(item.path) ? 'text-blue-400 border-b-2 border-blue-400' : ''
                  }`}
                >
                  {item.name}
                </Link>
                {item.subItems && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-blue-700 rounded-xl shadow-2xl border border-white/10 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                    {item.subItems.map((sub) => (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        className="block px-6 py-3 text-white/80 hover:bg-white/5 hover:text-white font-bold transition-colors"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center space-x-1 text-yellow-400 hover:text-yellow-300"
              >
                <ShieldCheck size={20} />
                <span>관리자</span>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-medium">{profile?.displayName || user.displayName}</span>
                  <span className="text-xs opacity-75">
                    {profile?.role === 'admin' ? '관리자' : profile?.approved ? '정조합원' : '승인대기'}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-white/10 transition-colors"
                  title="로그아웃"
                >
                  <LogOut size={24} />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="flex items-center space-x-2 bg-white text-primary px-4 py-2 rounded-md font-bold hover:bg-blue-50 transition-colors"
                >
                  <LogIn size={20} />
                  <span>로그인</span>
                </Link>
                <Link
                  to="/signup"
                  className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-md font-bold hover:opacity-90 transition-opacity"
                >
                  <UserIcon size={20} />
                  <span>회원가입</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
