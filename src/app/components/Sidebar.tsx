import { Home, Users, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
  doctorName: string;
  onLogout: () => void;
}

export function Sidebar({ isCollapsed, onToggle, currentView, onNavigate, doctorName, onLogout }: SidebarProps) {
  return (
    <>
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
              <div className="w-8 h-8 rounded-full bg-[#1d2e6b] flex items-center justify-center">
                <span className="text-sm font-medium">M</span>
              </div>
              <span className="font-medium">Medsyn'IA</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggle}
              className="p-1.5 rounded hover:bg-white/10 transition-colors"
              aria-label={isCollapsed ? 'Ouvrir la barre latérale' : 'Fermer la barre latérale'}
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

        <div className="p-4 border-t border-white/10 flex flex-col gap-4">
          {!isCollapsed && (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#1d2e6b] flex items-center justify-center text-sm font-medium text-white">
                {(() => {
                  if (!doctorName) return '';
                  const name = doctorName.replace(/^\s*Dr\.?\s+/i, '').trim();
                  const parts = name.split(/\s+/).filter(Boolean);
                  if (parts.length === 0) return '';
                  return parts.slice(0, 2).map(p => p[0].toUpperCase()).join('');
                })()}
              </div>
              <div className="text-sm min-w-0">
                <div className="font-medium truncate">{doctorName ? (/^\s*Dr\.?\s+/i.test(doctorName) ? doctorName : `Dr. ${doctorName}`) : ''}</div>
              </div>
            </div>
          )}
          <button
            onClick={onLogout}
            className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${isCollapsed ? 'p-2 rounded-full' : 'hover:bg-white/10'}`}
            aria-label="Se déconnecter"
          >
            <span className="inline-flex items-center gap-2">
              <LogOut size={isCollapsed ? 18 : 16} />
              {!isCollapsed && 'Déconnexion'}
            </span>
          </button>
        </div>
      </div>
      {isCollapsed && (
        <button
          aria-label="Open sidebar"
          onClick={onToggle}
          style={{
            position: 'fixed',
            left: 8,
            top: 16,
            zIndex: 60,
            width: 40,
            height: 40,
            borderRadius: 9999,
            backgroundColor: 'var(--brand)',
            color: 'var(--color-on-brand)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 18px rgba(0,0,0,0.18)'
          }}
        >
          <ChevronRight size={18} />
        </button>
      )}
    </>
  );
}
