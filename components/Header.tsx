import React from 'react';

interface HeaderProps {
  onToggleSidebar: () => void;
  title: string;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, title }) => {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between lg:hidden">
      <div className="flex items-center gap-4">
        <button 
            onClick={onToggleSidebar} 
            className="p-2 -ml-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
        </button>
        <div className="flex flex-col">
            <h2 className="text-lg font-bold text-slate-800 leading-tight">{title}</h2>
        </div>
      </div>
      
      <div className="flex items-center">
         {/* Placeholder for right side header content on mobile, maybe notifications */}
      </div>
    </header>
  );
};

export default Header;