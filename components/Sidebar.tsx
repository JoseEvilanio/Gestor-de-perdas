import React from 'react';
import { APP_MODULES } from '../constants';
import { UserRole } from '../types';

interface SidebarProps {
  activeModule: string;
  onModuleChange: (moduleId: string) => void;
  currentUserRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  isOpen: boolean;
  onClose: () => void;
}

// Helper to get icons based on module ID
const getModuleIcon = (id: string) => {
  switch (id) {
    case 'dashboard':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />;
    case 'suppliers':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z" />;
    case 'bonuses':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />;
    case 'bonus-products':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />;
    case 'losses':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />;
    case 'shelf-points':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" />;
    case 'negotiations':
      return <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.794 3.391c.917-.267 1.905-.487 2.896-.647M2.25 18.75V7.236A2.25 2.25 0 014.485 5.006l4.56-2.28a1.125 1.125 0 011.079 0l4.56 2.28c.452.227.84.536 1.164.928M2.25 18.75V21h19.5V7.236A2.25 2.25 0 0019.515 5.006l-4.56-2.28a1.125 1.125 0 00-1.079 0l-4.56 2.28a2.25 2.25 0 00-1.164 2.128M12.75 6.75H7.5V18h12" />;
    default:
      return <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6z" />;
  }
};

const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onModuleChange,
  currentUserRole,
  onRoleChange,
  isOpen,
  onClose,
}) => {
  const userRoles: UserRole[] = Object.values(UserRole);

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900 bg-opacity-70 z-30 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        ></div>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-slate-100 transition-transform duration-300 ease-in-out shadow-2xl
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:flex lg:flex-col`}
      >
        <div className="flex flex-col justify-center items-center h-24 border-b border-slate-700/50 bg-slate-900">
            <div className="flex items-center gap-3 px-6 w-full">
                <div className="bg-indigo-600 p-2 rounded-lg">
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-white">
                        <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                     </svg>
                </div>
                <div>
                    <h1 className="text-lg font-bold tracking-tight text-white leading-tight">SG Fornecedores</h1>
                    <p className="text-xs text-slate-400 font-medium">Gestão & Negociação</p>
                </div>
            </div>
            <button onClick={onClose} className="absolute top-6 right-4 lg:hidden text-slate-400 hover:text-white">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        <nav className="flex-grow py-6 px-3 overflow-y-auto scrollbar-hide">
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Menu Principal</p>
          <ul className="space-y-1">
            {APP_MODULES.map((module) => {
              const isActive = activeModule === module.id;
              return (
                <li key={module.id}>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      onModuleChange(module.id);
                      if(window.innerWidth < 1024) onClose(); 
                    }}
                    className={`group flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 ease-in-out
                      ${isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                  >
                    <svg
                      className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200
                      ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      {getModuleIcon(module.id)}
                    </svg>
                    {module.name}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-700/50 bg-slate-900">
          <div className="bg-slate-800 rounded-lg p-4">
            <p className="text-xs text-slate-400 font-medium mb-2 uppercase tracking-wide">Acesso atual</p>
            <div className="relative">
                <select
                    value={currentUserRole}
                    onChange={(e) => onRoleChange(e.target.value as UserRole)}
                    className="block w-full pl-3 pr-8 py-2 text-sm bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none cursor-pointer shadow-sm transition-colors"
                >
                    {userRoles.map((role) => (
                    <option key={role} value={role}>
                        {role}
                    </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-300">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
          </div>
          <div className="mt-4 flex items-center px-2">
              <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white">
                  {currentUserRole.substring(0,2).toUpperCase()}
              </div>
              <div className="ml-3">
                  <p className="text-sm font-medium text-white">Usuário</p>
                  <p className="text-xs text-slate-400 truncate w-32">{currentUserRole}</p>
              </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;