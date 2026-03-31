import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import Sidebar from './components/Sidebar';
import Home from './components/Home';
import Board from './components/Board';
import PostForm from './components/PostForm';
import PostView from './components/PostView';
import AdminPanel from './components/AdminPanel';
import MenuBoard from './components/MenuBoard';
import Login from './components/Login';
import SignUp from './components/SignUp';
import CompleteProfile from './components/CompleteProfile';
import PendingApproval from './components/PendingApproval';
import Executives from './pages/Executives';
import OrgChart from './pages/OrgChart';
import { useAuth } from './contexts/AuthContext';

const ProfileGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  // If logged in but no profile, must complete profile
  if (user && !profile && location.pathname !== '/complete-profile') {
    return <Navigate to="/complete-profile" replace />;
  }

  // If logged in, has profile, but not approved and not admin
  if (user && profile && !profile.approved && profile.role !== 'admin' && 
      location.pathname !== '/pending-approval' && 
      location.pathname !== '/complete-profile') {
    return <Navigate to="/pending-approval" replace />;
  }

  return <>{children}</>;
};

const SectionLayout: React.FC<{ title: string; items: { name: string; path: string }[]; children: React.ReactNode }> = ({ title, items, children }) => (
  <div className="max-w-7xl mx-auto flex">
    <Sidebar title={title} items={items} />
    <div className="flex-1 min-h-screen">
      {children}
    </div>
  </div>
);

const IntroSection = () => (
  <SectionLayout 
    title="지회소개" 
    items={[
      { name: '임원소개', path: '/intro/executives' },
      { name: '조직도', path: '/intro/org' }
    ]}
  >
    <Routes>
      <Route path="executives" element={<Board category="executives" title="임원소개" />} />
      <Route path="org" element={<Board category="org" title="조직도" />} />
      <Route index element={<Navigate to="executives" replace />} />
    </Routes>
  </SectionLayout>
);

const NewsSection = () => (
  <SectionLayout 
    title="지회소식" 
    items={[
      { name: '공지사항', path: '/news/announcements' },
      { name: '민주항해 제호별', path: '/news/voyage' },
      { name: '건기지회소식지 제호별', path: '/news/newsletter' },
      { name: '월 식당 메뉴', path: '/news/menu' }
    ]}
  >
    <Routes>
      <Route path="announcements" element={<Board category="announcements" title="공지사항" />} />
      <Route path="voyage" element={<Board category="voyage" title="민주항해 제호별" />} />
      <Route path="newsletter" element={<Board category="newsletter" title="건기지회소식지 제호별" />} />
      <Route path="menu" element={<MenuBoard />} />
      <Route index element={<Navigate to="announcements" replace />} />
    </Routes>
  </SectionLayout>
);

const CommunitySection = () => (
  <SectionLayout 
    title="소통광장" 
    items={[
      { name: '자유게시판', path: '/community/free' },
      { name: '산보위 안건등록', path: '/community/safety' },
      { name: '노사협의회 안건등록', path: '/community/council' }
    ]}
  >
    <Routes>
      <Route path="free" element={<Board category="free" title="자유게시판" />} />
      <Route path="safety" element={<Board category="safety" title="산보위 안건등록" />} />
      <Route path="council" element={<Board category="council" title="노사협의회 안건등록" />} />
      <Route index element={<Navigate to="free" replace />} />
    </Routes>
  </SectionLayout>
);

const ArchiveSection = () => (
  <SectionLayout 
    title="통합 자료실" 
    items={[
      { name: '단체협약', path: '/archive/agreement' },
      { name: '규정규칙', path: '/archive/rules' },
      { name: '각종제도', path: '/archive/systems' },
      { name: '노사협의회', path: '/archive/council' },
      { name: '산업안전보건위원회', path: '/archive/safety' },
      { name: '감사위원회', path: '/archive/audit' },
      { name: '선거관리위원회', path: '/archive/election' },
      { name: '후생복지 업무협약', path: '/archive/welfare' },
      { name: '사진첩', path: '/archive/photos' }
    ]}
  >
    <Routes>
      <Route path="agreement" element={<Board category="agreement" title="단체협약" />} />
      <Route path="rules" element={<Board category="rules" title="규정규칙" />} />
      <Route path="systems" element={<Board category="systems" title="각종제도" />} />
      <Route path="council" element={<Board category="archive-council" title="노사협의회" />} />
      <Route path="safety" element={<Board category="archive-safety" title="산업안전보건위원회" />} />
      <Route path="audit" element={<Board category="audit" title="감사위원회" />} />
      <Route path="election" element={<Board category="election" title="선거관리위원회" />} />
      <Route path="welfare" element={<Board category="welfare" title="후생복지 업무협약" />} />
      <Route path="photos" element={<Board category="photos" title="사진첩" />} />
      <Route index element={<Navigate to="agreement" replace />} />
    </Routes>
  </SectionLayout>
);

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ProfileGuard>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/intro/*" element={<IntroSection />} />
              <Route path="/news/*" element={<NewsSection />} />
              <Route path="/community/*" element={<CommunitySection />} />
              <Route path="/archive/*" element={<ArchiveSection />} />
              <Route path="/post/:id" element={<PostView />} />
              <Route path="/write" element={<PostForm />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />
              <Route path="/pending-approval" element={<PendingApproval />} />
              <Route path="/intro/executives" element={<Executives />} />
              <Route path="/intro/organization" element={<OrgChart />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </ProfileGuard>
      </AuthProvider>
    </Router>
  );
}
