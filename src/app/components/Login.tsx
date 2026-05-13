import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, Sun, Moon } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
// import TopGraphic from '@/assets/top-right-graphic.svg';
// import Stetoscope from '@/assets/stetoscope.png';

interface LoginProps {
  onLogin: (name: string) => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

export function Login({ onLogin, isDark, onToggleTheme }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('Docteur Youssef Effat');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const next = params.get('next') ? decodeURIComponent(params.get('next')!) : '/';

  useEffect(() => {
    if (auth.isAuthenticated) {
      navigate('/');
    }
  }, [auth.isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await auth.login(email, password);
      // prefer the returned user full name if available, fallback to email
      const user = localStorage.getItem('user_fullname') || localStorage.getItem('user_email') || name;
      onLogin(user);
      navigate(next || '/');
    } catch (err: any) {
      const mapError = (msg?: string | null) => {
        if (!msg) return 'Erreur de connexion';
        const m = msg.toLowerCase();
        if (m.includes('401') || m.includes('identifiants') || m.includes('incorrect')) {
          return 'Nom d’utilisateur ou mot de passe incorrect.';
        }
        if (m.includes('network') || m.includes('failed to fetch') || m.includes('fetch')) {
          return 'Impossible de joindre le serveur. Vérifiez votre connexion réseau.';
        }
        return msg;
      };
      setError(mapError(err?.message || null));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      // demoLogin is provided by AuthContext when demo mode is desired
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (auth as any).demoLogin?.();
      const user = localStorage.getItem('user_fullname') || localStorage.getItem('user_email') || name;
      onLogin(user);
      navigate(next || '/');
    } catch (err) {
      setError('Impossible de démarrer la démo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page min-h-screen flex items-center justify-center py-8 px-4">
      <div className="decorative-bubble hidden md:block" aria-hidden />
      {/* {!isDark && (
        <img
          src={TopGraphic}
          alt=""
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            zIndex: 5,
            height: '1970px',
            width: '1900px',
            opacity: 0.98,
            mixBlendMode: 'screen',
            right: '0vw',
            top: '48%',
            transform: 'translateY(-50%)'
          }}
        />
      )} */}
      <div className="w-full max-w-md relative z-10 mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center mb-8 gap-4">
          <div className="text-center w-full">
            <div className="inline-flex items-center justify-center mb-4" style={{ backgroundColor: 'transparent' }}>
              {/* <img src={Stetoscope} alt="Stéthoscope" className="w-240 h-24 object-contain" /> */}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: 'var(--color-on-brand)' }}>MEDSYN'IA</h1>
            <p className="text-sm" style={{ color: 'var(--color-on-brand)' }}>Votre assistant vocal IA qui redonne du temps au soin</p>
          </div>
          {/* <div className="ml-4">
            <button onClick={onToggleTheme} className="p-2 rounded" aria-label="Toggle theme">
              {isDark ? <Sun size={18} className="text-white" /> : <Moon size={18} className="text-gray-800" />}
            </button>
          </div> */}
        </div>

        <div className="login-card p-4 sm:p-6 rounded-md" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', backgroundColor: 'var(--color-card)' }}>
          <h2 className="text-base font-medium mb-4" style={{ color: 'var(--brand-foreground)' }}>Connexion</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--brand-foreground)' }}>
                E-mail
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:outline-none"
                        style={{ borderRadius: '4px', backgroundColor: 'var(--color-input-background)', outlineColor: 'var(--brand)' }}
                  placeholder="medecin@hopital.fr"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--brand-foreground)' }}>
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:outline-none"
                      style={{ borderRadius: '4px', backgroundColor: 'var(--color-input-background)', outlineColor: 'var(--brand)' }}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* hide real submit button, use demo button as the primary login action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-white font-medium rounded transition-colors hover:opacity-90"
              style={{ backgroundColor: 'var(--brand)', borderRadius: '4px', display: 'none' }}
            >
              {loading ? 'Connexion…' : 'Se connecter en toute sécurité'}
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-2.5 text-white font-medium rounded transition-colors hover:opacity-90"
              style={{ backgroundColor: 'var(--brand)', borderRadius: '4px' }}
            >
              {loading ? 'Connexion…' : 'Se connecter en toute sécurité'}
            </button>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-3 border border-red-200 bg-red-50 text-red-800 p-3 rounded text-sm"
              >
                {error}
              </div>
            )}

            <div className="text-xs text-center text-gray-500 mt-4">
              Conforme à l'Hébergement de Données de Santé (HDS)
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
