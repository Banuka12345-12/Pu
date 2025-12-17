import React from 'react';
import { Mic } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between py-6 px-4 md:px-0">
      <div className="flex items-center gap-2">
        <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
          <Mic className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Katha AI
          </h1>
          <p className="text-xs text-slate-400 font-medium tracking-wide">TEXT TO SPEECH</p>
        </div>
      </div>
      <div className="text-right hidden sm:block">
        <p className="text-sm text-slate-400">Powered by Google Gemini</p>
      </div>
    </header>
  );
};

export default Header;