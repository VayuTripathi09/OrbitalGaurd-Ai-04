import { Link, useLocation } from 'react-router-dom';
import { Globe, Settings, Activity, Radar, ShieldAlert, Focus, Zap, FileText, Compass } from 'lucide-react';

export const Sidebar = () => {
  const location = useLocation();

  const links = [
    { path: '/', icon: Globe, label: 'Mission Control' },
    { path: '/debris', icon: Radar, label: 'Debris Detection' },
    { path: '/collision', icon: ShieldAlert, label: 'Collision Risk' },
    { path: '/simulation', icon: Focus, label: 'Orbital Sandbox' },
    { path: '/propulsion', icon: Zap, label: 'Propulsion Lab' },
    { path: '/analytics', icon: Activity, label: 'Analytics' },
    { path: '/media', icon: FileText, label: 'Mission Logs' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="w-16 hover:w-60 transition-all duration-250 ease-in-out h-full bg-[#0a0f1d] border-r border-slate-800/60 overflow-hidden flex flex-col group z-50 absolute left-0 top-0 bottom-0 shadow-lg">
      {/* Logo Header */}
      <div className="flex items-center gap-3.5 px-4.5 py-5 border-b border-slate-850 shrink-0">
        <Compass size={22} className="text-neonCyan shrink-0" />
        <span className="font-orbitron font-bold text-xs tracking-wider text-slate-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          ORBITAL GUARD
        </span>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col gap-1.5 mt-4 flex-1 px-2.5">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link 
              key={link.path} 
              to={link.path}
              className={`flex items-center gap-4.5 p-2 rounded-md transition-all duration-150 relative ${
                isActive 
                  ? 'text-slate-100 bg-slate-800/50' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/40'
              }`}
            >
              {/* Active Side-bar indicator */}
              {isActive && (
                <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-neonCyan rounded-r" />
              )}
              
              <link.icon size={18} className={`shrink-0 ${isActive ? 'text-neonCyan' : 'text-slate-400 group-hover:text-slate-300'}`} />
              <span className="font-orbitron text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {link.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-850 shrink-0 flex items-center justify-center group-hover:justify-start gap-3">
        <div className="w-6 h-6 rounded-full bg-slate-850 flex items-center justify-center text-[10px] font-mono text-neonCyan border border-slate-700 shrink-0">
          OP
        </div>
        <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-200 overflow-hidden">
          <span className="text-[10px] font-semibold text-slate-350 truncate">V. Tripathi</span>
          <span className="text-[8px] text-slate-500 font-mono">CONSOLE_OP</span>
        </div>
      </div>
    </div>
  );
};
