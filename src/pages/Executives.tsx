import React from 'react';
import Portfolio from '../components/Portfolio';
import PhotoManager from '../components/PhotoManager';
import { useAuth } from '../contexts/AuthContext';

const Executives: React.FC = () => {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="bg-white min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isAdmin && (
          <div className="mb-12">
            <PhotoManager category="executives" title="임원소개" />
          </div>
        )}
        
        <Portfolio 
          category="executives" 
          title="임원소개" 
          description="현대건설기계지회를 이끌어가는 자랑스러운 임원진을 소개합니다."
        />
      </div>
    </div>
  );
};

export default Executives;
