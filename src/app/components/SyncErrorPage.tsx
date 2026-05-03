import { AlertTriangle } from 'lucide-react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

export function SyncErrorPage() {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const jobId = params.jobId;
  const errorMessage = (location.state as { message?: string })?.message || 'La synchronisation avec le DPI a échoué.';

  return (
    <div className="h-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-accent)' }}>
      <div className="max-w-lg w-full px-8">
        <div className="bg-white rounded p-10 text-center" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center" style={{ backgroundColor: '#FEE2E2' }}>
            <AlertTriangle size={40} style={{ color: '#B91C1C' }} />
          </div>
          <h2 className="text-2xl font-medium mb-3" style={{ color: 'var(--brand-foreground)' }}>
            Problème de synchronisation
          </h2>
          <p className="text-slate-600 mb-6">{errorMessage}</p>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={() => navigate(jobId ? `/consultation/review/${jobId}` : '/')}
              className="px-6 py-3 bg-slate-800 text-white rounded transition-colors hover:bg-slate-700"
            >
              Revenir à la revue
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 border border-slate-300 text-slate-700 rounded transition-colors hover:bg-slate-100"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
