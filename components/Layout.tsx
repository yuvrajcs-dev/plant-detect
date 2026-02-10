
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col relative selection:bg-emerald-600 selection:text-white">
      {/* Immersive Organic Decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[-1]">
        {/* Large Decorative Leaf Top Right */}
        <div className="absolute -top-20 -right-20 w-[600px] h-[600px] text-emerald-100/30 animate-float opacity-40">
           <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,3.05 16.25,9 12,9C11,9 8,7 8,7V5C8,5 7,4 6,2C5,4 4,3 4,5V8C4,8 5,9 6,9H12C15.11,9 18.53,6.11 20.28,4.32C19.95,5.58 18.76,7.85 17,8Z" />
          </svg>
        </div>
        
        {/* Decorative Leaf Bottom Left */}
        <div className="absolute -bottom-32 -left-32 w-[700px] h-[700px] text-teal-100/20 animate-float-delayed rotate-180 opacity-50">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M21,11C21,16.5 16.5,21 11,21C5.5,21 1,16.5 1,11C1,5.5 5.5,1 11,1C11,1 11,5 11,11C11,11 15,11 21,11Z" />
          </svg>
        </div>

        {/* Floating Accents */}
        <div className="absolute top-1/4 left-10 w-16 h-16 bg-emerald-100/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-20 w-32 h-32 bg-teal-100/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <header className="fixed top-0 left-0 right-0 z-[100] px-6 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="glass rounded-[1.5rem] px-8 h-20 flex items-center justify-between shadow-xl shadow-emerald-900/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200 ring-4 ring-white">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z"/></svg>
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-slate-900 font-outfit leading-none tracking-tight">FloraScan <span className="text-emerald-600">Pro</span></h1>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1.5">Enterprise Diagnostic Unit</span>
              </div>
            </div>
            
            <nav className="hidden lg:flex items-center gap-2">
              <a href="#" className="px-5 py-2.5 text-sm font-bold text-emerald-700 bg-emerald-50 rounded-xl transition-all">Console</a>
              <a href="#analytics" className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">Analytics</a>
              <a href="#history" className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">Archive</a>
            </nav>

            <div className="flex items-center gap-6">
               <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-slate-900 rounded-full border border-slate-800 shadow-inner">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Neural Core v3</span>
               </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-36 pb-20 relative z-10">
        {children}
      </main>

      <footer className="bg-white/90 backdrop-blur-md border-t border-slate-100 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="md:col-span-2 space-y-6">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z"/></svg>
                </div>
                <h2 className="text-xl font-bold text-slate-900 font-outfit">FloraScan Pro</h2>
             </div>
             <p className="text-slate-500 leading-relaxed max-w-sm">Leading the digital transformation in agriculture through advanced plant pathology and neural diagnostics.</p>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-6">Documentation</h3>
            <ul className="space-y-4 text-sm text-slate-500 font-medium">
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Diagnostic Methods</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Pathogen DB</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-6">Support</h3>
            <ul className="space-y-4 text-sm text-slate-500 font-medium">
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Expert Help</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Report Issue</a></li>
              <li className="text-emerald-600 font-bold">API Status: Online</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-8 mt-16 pt-8 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
          <p>© 2024 FloraScan Technologies</p>
          <p>Powered by Gemini Pro Vision Engine</p>
        </div>
      </footer>
    </div>
  );
};
