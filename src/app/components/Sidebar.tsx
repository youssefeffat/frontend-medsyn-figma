import { Home, Users, ChevronLeft, ChevronRight, Sun, Moon } from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
  doctorName: string;
  isDark?: boolean;
  onThemeToggle?: () => void;
}

export function Sidebar({ isCollapsed, onToggle, currentView, onNavigate, doctorName, isDark, onThemeToggle }: SidebarProps) {
  return (
    <div
      className="h-full flex flex-col transition-all duration-300"
      style={{
        width: isCollapsed ? '64px' : '240px',
        backgroundColor: 'var(--brand-foreground)',
        color: 'var(--color-on-brand)'
      }}
    >
      <div className="p-4 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
              <span className="text-sm font-medium">M</span>
            </div>
            <span className="font-medium">Medsyn'IA</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            onClick={onThemeToggle}
            className="p-1.5 rounded hover:bg-white/10 transition-colors flex items-center justify-center"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={onToggle}
            className="p-1.5 rounded hover:bg-white/10 transition-colors"
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1">
        <button
          onClick={() => onNavigate('home')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-colors ${
            currentView === 'home'
              ? 'bg-white/10'
              : 'hover:bg-white/5'
          }`}
        >
          <Home size={20} />
          {!isCollapsed && <span>Accueil</span>}
        </button>

        <button
          onClick={() => onNavigate('patients')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded transition-colors ${
            currentView === 'patients' || currentView === 'patient-detail'
              ? 'bg-white/10'
              : 'hover:bg-white/5'
          }`}
        >
          <Users size={20} />
          {!isCollapsed && <span>Patients</span>}
        </button>
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium">
              {doctorName.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          {!isCollapsed && (
            <div className="text-sm">
              <div className="font-medium">{doctorName}</div>
              <div className="text-white/60 text-xs">Médecin</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
