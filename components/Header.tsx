import React from 'react';
import { Languages, Github } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-lg bg-white/80 border-b border-slate-200">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary-600 rounded-lg text-white">
            <Languages size={24} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">
            SinoTranslatr
          </h1>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-slate-500 font-medium">
          <span className="hidden sm:block">Powered by Gemini 2.5 Flash</span>
          <a 
            href="#" 
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="GitHub"
          >
            <Github size={20} />
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;