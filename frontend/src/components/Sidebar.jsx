import { useState } from 'react';
import {
  HiOutlineBeaker,
  HiOutlineCube,
  HiOutlineBolt,
  HiOutlineChartBar,
  HiOutlineAcademicCap,
  HiOutlineSparkles,
} from 'react-icons/hi2';

const modules = [
  {
    id: 'quantum-well',
    name: 'Quantum Well',
    subtitle: 'Infinite Square Well',
    icon: HiOutlineBeaker,
    active: true,
    color: 'quantum',
  },
  {
    id: 'chaos',
    name: 'Chaos Theory',
    subtitle: 'Lorenz & Double Pendulum',
    icon: HiOutlineCube,
    active: false,
    color: 'plasma',
  },
  {
    id: 'em-fields',
    name: 'EM Fields',
    subtitle: 'Crossed E × B',
    icon: HiOutlineBolt,
    active: false,
    color: 'energy',
  },
  {
    id: 'curve-fit',
    name: 'Curve Fitting',
    subtitle: 'Statistical Analysis',
    icon: HiOutlineChartBar,
    active: false,
    color: 'photon',
  },
];

const colorMap = {
  quantum: {
    active: 'bg-quantum-500/10 border-quantum-500/30 text-quantum-400',
    icon: 'text-quantum-400',
    dot: 'bg-quantum-400',
  },
  plasma: {
    active: 'bg-plasma-500/10 border-plasma-500/30 text-plasma-400',
    icon: 'text-plasma-400',
    dot: 'bg-plasma-400',
  },
  energy: {
    active: 'bg-energy-500/10 border-energy-500/30 text-energy-400',
    icon: 'text-energy-400',
    dot: 'bg-energy-400',
  },
  photon: {
    active: 'bg-photon-500/10 border-photon-500/30 text-photon-400',
    icon: 'text-photon-400',
    dot: 'bg-photon-400',
  },
};

export default function Sidebar({ currentModule, onModuleChange }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        ${collapsed ? 'w-20' : 'w-72'}
        h-screen sticky top-0
        bg-void-900/80 backdrop-blur-xl
        border-r border-white/[0.06]
        flex flex-col
        transition-all duration-300 ease-in-out
        z-50
      `}
    >
      {/* ─── Logo ─── */}
      <div className="p-5 border-b border-white/[0.06]">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 group cursor-pointer w-full"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-quantum-500 to-plasma-600 flex items-center justify-center flex-shrink-0 shadow-glow-quantum">
            <HiOutlineSparkles className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-lg font-bold gradient-text tracking-tight">
                PhysicaQuant
              </h1>
              <p className="text-[10px] text-gray-500 font-medium tracking-wider uppercase">
                Physics Simulator
              </p>
            </div>
          )}
        </button>
      </div>

      {/* ─── Navigation ─── */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 py-2 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
            Modules
          </p>
        )}
        {modules.map((mod) => {
          const isActive = currentModule === mod.id;
          const colors = colorMap[mod.color];
          const Icon = mod.icon;

          return (
            <button
              key={mod.id}
              onClick={() => mod.active && onModuleChange(mod.id)}
              disabled={!mod.active}
              className={`
                w-full flex items-center gap-3
                ${collapsed ? 'justify-center px-2 py-3' : 'px-3 py-3'}
                rounded-xl text-left
                transition-all duration-200
                ${
                  isActive
                    ? `${colors.active} border shadow-lg`
                    : mod.active
                    ? 'hover:bg-white/[0.04] text-gray-400 hover:text-gray-200 border border-transparent'
                    : 'text-gray-600 cursor-not-allowed border border-transparent opacity-50'
                }
              `}
              title={collapsed ? mod.name : undefined}
            >
              <div
                className={`
                  w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0
                  ${isActive ? colors.icon : 'text-gray-500'}
                  ${isActive ? 'bg-white/[0.08]' : 'bg-white/[0.03]'}
                  transition-colors duration-200
                `}
              >
                <Icon className="w-5 h-5" />
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold truncate ${
                        isActive ? 'text-white' : ''
                      }`}
                    >
                      {mod.name}
                    </span>
                    {!mod.active && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/[0.06] text-gray-500 font-medium">
                        Soon
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-gray-500 truncate block">
                    {mod.subtitle}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* ─── Footer ─── */}
      {!collapsed && (
        <div className="p-4 border-t border-white/[0.06]">
          <div className="glass-card p-3 rounded-xl">
            <div className="flex items-center gap-2 mb-1">
              <HiOutlineAcademicCap className="w-4 h-4 text-plasma-400" />
              <span className="text-xs font-semibold text-gray-300">
                Physics Engine
              </span>
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Finite difference method • SciPy eigensolver • NumPy computation
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
