import React, { useState } from 'react';
import { Tab } from './types';
import { SolverTab } from './components/SolverTab';
import { VisualizerTab } from './components/VisualizerTab';
import { AnimatorTab } from './components/AnimatorTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.SOLVER);

  const renderTab = () => {
    switch (activeTab) {
      case Tab.SOLVER: return <SolverTab />;
      case Tab.VISUALIZER: return <VisualizerTab />;
      case Tab.ANIMATOR: return <AnimatorTab />;
      default: return <SolverTab />;
    }
  };

  const navItems = [
    { id: Tab.SOLVER, label: 'Solver', icon: 'chat_bubble' },
    { id: Tab.VISUALIZER, label: 'Visual', icon: 'palette' },
    { id: Tab.ANIMATOR, label: 'Motion', icon: 'movie' },
  ];

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans selection:bg-indigo-500/30">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen"></div>
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-violet-900/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen"></div>

      {/* Left Vertical Sidebar */}
      <aside className="w-20 flex flex-col items-center py-6 border-r border-white/5 bg-black/40 backdrop-blur-xl z-50 shrink-0 relative">
        {/* Logo */}
        <div className="mb-10 group">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300 ring-1 ring-white/10">
            <span className="text-xl font-bold font-mono text-white">Σ</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-6 w-full px-3">
          {navItems.map((item) => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id)}
               className={`group relative flex items-center justify-center w-full aspect-square rounded-xl transition-all duration-300 ${
                 activeTab === item.id 
                   ? 'bg-white/10 text-white shadow-inner ring-1 ring-white/10' 
                   : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
               }`}
             >
                <span className={`material-symbols-outlined text-2xl transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {item.icon}
                </span>
                
                {/* Active Indicator Bar */}
                {activeTab === item.id && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                )}
                
                {/* Tooltip */}
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-gray-900/90 border border-white/10 backdrop-blur text-xs font-medium text-white rounded-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all pointer-events-none whitespace-nowrap z-50 shadow-xl">
                  {item.label}
                </div>
             </button>
          ))}
        </div>

        <div className="mt-auto opacity-40 hover:opacity-100 transition-opacity">
           <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1">
             <span className="material-symbols-outlined text-lg">bolt</span>
           </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden bg-transparent flex flex-col">
        <div className="flex-1 h-full w-full relative z-10">
            {renderTab()}
        </div>
      </main>
    </div>
  );
}