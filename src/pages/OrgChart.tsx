import React from 'react';
import Portfolio from '../components/Portfolio';
import PhotoManager from '../components/PhotoManager';
import { useAuth } from '../contexts/AuthContext';

const OrgChart: React.FC = () => {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="bg-white min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isAdmin && (
          <div className="mb-12">
            <PhotoManager category="org_chart" title="조직도" />
          </div>
        )}
        
        <Portfolio 
          category="org_chart" 
          title="조직도" 
          description="현대건설기계지회의 체계적인 조직 구성을 확인하실 수 있습니다."
        />
      </div>
    </div>
  );
};

export default OrgChart;
