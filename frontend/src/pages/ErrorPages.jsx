import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, FileSearch, Home } from 'lucide-react';

export const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center max-w-sm">
        <div className="h-16 w-16 rounded-2xl bg-indigo-650/15 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6">
          <FileSearch size={32} />
        </div>
        <h1 className="text-4xl font-black text-slate-100 tracking-wide">404</h1>
        <h2 className="text-base font-bold text-slate-350 mt-2 tracking-wide uppercase">Page Not Found</h2>
        <p className="text-xs text-slate-500 mt-3 leading-relaxed">
          The page you are trying to reach doesn't exist or might have been relocated to another address.
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-6 flex items-center gap-2 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold text-xs px-5 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/10"
        >
          <Home size={14} />
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export const Forbidden = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center max-w-sm">
        <div className="h-16 w-16 rounded-2xl bg-rose-650/15 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-6">
          <ShieldAlert size={32} />
        </div>
        <h1 className="text-4xl font-black text-slate-100 tracking-wide">403</h1>
        <h2 className="text-base font-bold text-slate-350 mt-2 tracking-wide uppercase">Access Denied</h2>
        <p className="text-xs text-slate-500 mt-3 leading-relaxed">
          You do not have the required role privileges to access this dashboard administrative module.
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-6 flex items-center gap-2 bg-rose-650 hover:bg-rose-600 text-white font-semibold text-xs px-5 py-3 rounded-xl transition-all shadow-lg shadow-rose-600/10"
        >
          <Home size={14} />
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};
