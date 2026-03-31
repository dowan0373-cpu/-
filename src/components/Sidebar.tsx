import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

interface SidebarProps {
  title: string;
  items: { name: string; path: string }[];
}

const Sidebar: React.FC<SidebarProps> = ({ title, items }) => {
  const location = useLocation();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen p-6 hidden md:block">
      <h2 className="text-2xl font-bold text-sky-600 mb-8 border-b-2 border-sky-600 pb-2">
        {title}
      </h2>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={cn(
                "block py-3 px-4 rounded-md transition-all duration-200 font-medium",
                location.pathname === item.path
                  ? "bg-sky-500 text-white shadow-md"
                  : "text-gray-600 hover:bg-blue-50 hover:text-sky-600"
              )}
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default Sidebar;
