import React from 'react';
import Navbar from './Navbar';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Youtube, ExternalLink, ChevronRight } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-primary/70 text-white pt-8 pb-6 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-white/20"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-6">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center p-2 shadow-xl">
                <img 
                  src="https://ais-pre-oem2wyoxpxo6m3gge7gofq-658524345577.asia-east1.run.app/logo.png" 
                  alt="Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-white/80 tracking-widest uppercase mb-1">전국금속노동조합 현대중공업지부</span>
                <span className="text-3xl font-black tracking-tighter leading-none">현대건설기계지회</span>
              </div>
            </div>
            <div className="flex items-end space-x-4">
              <p className="text-white/70 text-xl font-bold leading-relaxed max-w-md">
                노동자의 권익을 보호하고,<br />
                더 나은 내일을 위해 함께 나아갑니다.
              </p>
              <button className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all shadow-lg active:scale-95 mb-1">
                <ExternalLink size={20} />
              </button>
            </div>
          </div>

          <div className="space-y-8">
            <h4 className="text-sm font-black text-white/50 uppercase tracking-widest border-b border-white/10 pb-4">연락처 및 위치</h4>
            <ul className="space-y-6">
              <li className="flex items-start space-x-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                  <MapPin size={20} />
                </div>
                <span className="text-white/70 font-bold leading-tight pt-1">울산광역시 동구 고늘로77 현대건설기계지회</span>
              </li>
              <li className="flex items-center space-x-4 group">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                  <Phone size={20} />
                </div>
                <span className="text-white/70 font-mono text-lg font-bold">052-202-8778</span>
              </li>
            </ul>
          </div>

          <div className="space-y-8">
            <h4 className="text-sm font-black text-white/50 uppercase tracking-widest border-b border-white/10 pb-4">관련 사이트</h4>
            <ul className="space-y-4">
              <li>
                <a href="https://kmwu.kr/" target="_blank" rel="noopener noreferrer" className="text-white/60 font-bold hover:text-white transition-colors flex items-center group">
                  <ChevronRight size={14} className="mr-2 text-white/20 group-hover:text-white transition-colors" />
                  전국금속노동조합
                </a>
              </li>
              <li>
                <a href="http://www.hhiun.or.kr/" target="_blank" rel="noopener noreferrer" className="text-white/60 font-bold hover:text-white transition-colors flex items-center group">
                  <ChevronRight size={14} className="mr-2 text-white/20 group-hover:text-white transition-colors" />
                  현대중공업지부
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
          <p className="text-white/40 text-xs font-black uppercase tracking-widest">
            © 2026 전국금속노동조합 현대중공업지부 현대건설기계지회. ALL RIGHTS RESERVED.
          </p>
          <div className="flex space-x-8 text-xs font-black text-white/40 uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">개인정보처리방침</a>
            <a href="#" className="hover:text-white transition-colors">이용약관</a>
            <a href="#" className="hover:text-white transition-colors">이메일무단수집거부</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-[#003366] selection:text-white">
      <Navbar />
      <main className="flex-grow bg-gray-50">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
