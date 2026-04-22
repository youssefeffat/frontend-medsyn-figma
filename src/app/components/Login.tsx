import { useState } from 'react';
import { Lock, User } from 'lucide-react';

interface LoginProps {
  onLogin: (name: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('Docteur Youssef Effat');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(name);
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-600 mb-4">
            <span className="text-2xl font-medium text-white">M</span>
          </div>
          <h1 className="text-2xl font-medium mb-2" style={{ color: '#1A2B42' }}>Medsyn'AI</h1>
          <p className="text-sm text-gray-600">Assistant vocal clinique IA</p>
        </div>

        <div className="bg-white p-8 rounded" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h2 className="text-lg font-medium mb-6" style={{ color: '#1A2B42' }}>Connexion</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A2B42' }}>
                E-mail
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  style={{ borderRadius: '4px', backgroundColor: '#F5F7FA' }}
                  placeholder="medecin@hopital.fr"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A2B42' }}>
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  style={{ borderRadius: '4px', backgroundColor: '#F5F7FA' }}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 text-white font-medium rounded transition-colors hover:opacity-90"
              style={{ backgroundColor: '#2D8B57', borderRadius: '4px' }}
            >
              Se connecter en toute sécurité
            </button>

            <div className="text-xs text-center text-gray-500 mt-4">
              Conforme à l'Hébergement de Données de Santé (HDS)
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
