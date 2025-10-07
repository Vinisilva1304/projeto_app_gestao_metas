import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { LogoutIcon, TargetIcon } from './icons';

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-slate-900/70 backdrop-blur-lg p-4 sticky top-0 z-40 border-b border-slate-800">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
            <TargetIcon className="h-8 w-8 text-cyan-400" />
            <h1 className="text-2xl font-bold text-white">INVIDIA Metas-AI</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-slate-300 hidden sm:block">Bem-vindo(a), <span className="font-semibold text-white">{user?.username}</span></span>
          <button
            onClick={logout}
            aria-label="Logout"
            className="flex items-center gap-2 bg-slate-700 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            <LogoutIcon className="h-5 w-5" />
            <span className="hidden sm:block">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;