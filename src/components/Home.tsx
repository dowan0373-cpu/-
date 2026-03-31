import React, { useEffect, useState } from 'react';
import { db, collection, query, orderBy, limit, onSnapshot, handleFirestoreError, OperationType, where } from '../firebase';
import { Post, Photo } from '../types';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ChevronRight, Bell, MessageSquare, Archive, Users, LayoutGrid, ArrowUpRight, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import PhotoManager from './PhotoManager';
import { motion, AnimatePresence } from 'motion/react';

const Home: React.FC = () => {
  const { profile } = useAuth();
  const [recentNews, setRecentNews] = useState<Post[]>([]);
  const [heroPhotos, setHeroPhotos] = useState<Photo[]>([]);
  const [showHeroManager, setShowHeroManager] = useState(false);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  useEffect(() => {
    const qNews = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(5));
    const unsubscribeNews = onSnapshot(qNews, (snapshot) => {
      setRecentNews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Post[]);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'posts/recent'));

    const qHero = query(
      collection(db, 'photos'),
      where('category', '==', 'homepage_hero'),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    const unsubscribeHero = onSnapshot(qHero, (snapshot) => {
      setHeroPhotos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Photo[]);
    });

    return () => {
      unsubscribeNews();
      unsubscribeHero();
    };
  }, []);

  useEffect(() => {
    if (heroPhotos.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroPhotos.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [heroPhotos.length]);

  const quickLinks = [
    { name: '지회소개', icon: <Users size={24} />, path: '/intro/executives', color: 'bg-blue-500' },
    { name: '공지사항', icon: <Bell size={24} />, path: '/news/announcements', color: 'bg-red-500' },
    { name: '자유게시판', icon: <MessageSquare size={24} />, path: '/community/free', color: 'bg-green-500' },
    { name: '통합자료실', icon: <Archive size={24} />, path: '/archive/agreement', color: 'bg-purple-500' },
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden group">
        <AnimatePresence mode="wait">
          <motion.img 
            key={heroPhotos.length > 0 ? heroPhotos[currentHeroIndex].url : 'default'}
            src={heroPhotos.length > 0 ? heroPhotos[currentHeroIndex].url : "https://picsum.photos/seed/union/1920/1080"} 
            alt="Main Banner" 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
        
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent flex flex-col justify-end p-20">
          <div className="max-w-7xl mx-auto w-full">
            {profile?.role === 'admin' && (
              <button 
                onClick={() => setShowHeroManager(!showHeroManager)}
                className="absolute top-8 right-8 bg-white/20 backdrop-blur-md p-3 rounded-full text-white hover:bg-white/40 transition-all z-20"
                title="배경 사진 관리"
              >
                <Settings size={24} />
              </button>
            )}
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center p-2 shadow-xl">
                <img 
                  src="https://ais-pre-oem2wyoxpxo6m3gge7gofq-658524345577.asia-east1.run.app/logo.png" 
                  alt="Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h2 className="text-white text-2xl font-black tracking-widest uppercase opacity-80">전국금속노동조합 현대중공업지부</h2>
            </div>
            <h1 className="text-white text-8xl font-black mb-8 tracking-tighter leading-none">
              현대건설기계지회
            </h1>
            <p className="text-white/80 text-2xl font-bold max-w-2xl leading-relaxed mb-12">
              우리는 노동자의 권익을 보호하고,<br />
              더 나은 내일을 위해 함께 나아갑니다.
            </p>
            <div className="flex space-x-6">
              <Link 
                to="/intro/executives" 
                className="bg-white text-primary px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all shadow-2xl hover:shadow-white/20 active:scale-95 flex items-center"
              >
                지회 소개 보기
                <ArrowUpRight className="ml-2" size={24} />
              </Link>
              <Link 
                to="/news/announcements" 
                className="bg-white/10 backdrop-blur-xl text-white border-2 border-white/20 px-10 py-5 rounded-2xl font-black text-lg hover:bg-white/20 transition-all active:scale-95 flex items-center"
              >
                최신 소식 확인
                <ChevronRight className="ml-2" size={24} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {showHeroManager && profile?.role === 'admin' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="bg-primary/5 p-8 rounded-3xl border-2 border-primary/10">
            <PhotoManager category="homepage_hero" title="홈페이지 메인 사진" />
            <p className="text-sm text-primary font-bold mt-4">
              * 등록된 사진들이 5초 간격으로 메인 배경에 순환 출력됩니다.
            </p>
          </div>
        </div>
      )}

      {/* Quick Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {quickLinks.map((link) => (
            <Link 
              key={link.path} 
              to={link.path}
              className="bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center text-center group hover:bg-primary transition-all duration-500 hover:-translate-y-4"
            >
              <div className={cn("w-20 h-20 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500", link.color)}>
                {link.icon}
              </div>
              <span className="text-xl font-black text-gray-900 group-hover:text-white transition-colors tracking-tighter">{link.name}</span>
              <p className="text-gray-400 text-sm mt-2 group-hover:text-white/60 transition-colors">바로가기</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Recent News */}
          <div className="space-y-10">
            <div className="flex justify-between items-end border-b-4 border-gray-100 pb-6">
              <h3 className="text-4xl font-black text-gray-900 tracking-tighter flex items-center">
                <Bell className="mr-4 text-red-500" size={36} />
                최신 소식
              </h3>
              <Link to="/news/announcements" className="text-gray-400 font-black text-sm uppercase tracking-widest hover:text-primary transition-colors flex items-center">
                더보기 <ChevronRight size={18} className="ml-1" />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {recentNews.map((post) => (
                <Link 
                  key={post.id} 
                  to={`/post/${post.id}`}
                  className="flex items-center justify-between py-6 group"
                >
                  <div className="flex flex-col space-y-1">
                    <span className="text-xl font-bold text-gray-800 group-hover:text-primary transition-colors line-clamp-1">{post.title}</span>
                    <span className="text-sm text-gray-400 font-mono">{format(post.createdAt.toDate(), 'yyyy-MM-dd')}</span>
                  </div>
                  <ChevronRight className="text-gray-200 group-hover:text-primary group-hover:translate-x-2 transition-all" size={24} />
                </Link>
              ))}
            </div>
          </div>

          {/* Board Grid */}
          <div className="grid grid-cols-2 gap-8">
            <div className="bg-gray-50 p-10 rounded-3xl border border-gray-100 flex flex-col justify-between group hover:bg-white hover:shadow-2xl transition-all duration-500">
              <LayoutGrid className="text-blue-500 mb-8 group-hover:scale-110 transition-transform" size={48} />
              <div>
                <h4 className="text-2xl font-black text-gray-900 mb-2 tracking-tighter">통합 자료실</h4>
                <p className="text-gray-400 font-bold text-sm mb-6">각종 규정 및 서식 자료</p>
                <Link to="/archive/agreement" className="text-primary font-black text-xs uppercase tracking-widest flex items-center">
                  자료실 이동 <ChevronRight size={14} className="ml-1" />
                </Link>
              </div>
            </div>
            <div className="bg-gray-50 p-10 rounded-3xl border border-gray-100 flex flex-col justify-between group hover:bg-white hover:shadow-2xl transition-all duration-500">
              <MessageSquare className="text-green-500 mb-8 group-hover:scale-110 transition-transform" size={48} />
              <div>
                <h4 className="text-2xl font-black text-gray-900 mb-2 tracking-tighter">소통 광장</h4>
                <p className="text-gray-400 font-bold text-sm mb-6">조합원들의 자유로운 소통</p>
                <Link to="/community/free" className="text-primary font-black text-xs uppercase tracking-widest flex items-center">
                  게시판 이동 <ChevronRight size={14} className="ml-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Banner */}
      <section className="bg-primary py-32 overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <div className="grid grid-cols-10 gap-4 rotate-12 scale-150">
            {Array.from({ length: 100 }).map((_, i) => (
              <div key={i} className="h-20 bg-white rounded-lg"></div>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-white text-6xl font-black mb-8 tracking-tighter">단결된 힘으로 승리하자!</h2>
          <p className="text-white/80 text-xl font-bold mb-12">전국금속노동조합 현대중공업지부 현대건설기계지회</p>
          <div className="flex justify-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white">
              <Users size={32} />
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white">
              <Bell size={32} />
            </div>
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white">
              <Archive size={32} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
