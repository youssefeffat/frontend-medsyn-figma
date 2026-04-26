import { CheckCircle2 } from 'lucide-react';

interface SuccessTransitionProps {
  onReturnToPatients: () => void;
}

export function SuccessTransition({ onReturnToPatients }: SuccessTransitionProps) {
  return (
    <div className="h-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-accent)' }}>
      <div className="max-w-lg w-full px-8">
        <div className="bg-white rounded p-12 text-center" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center" style={{ backgroundColor: 'var(--color-success-bg)' }}>
            <CheckCircle2 size={48} style={{ color: 'var(--color-success-foreground)' }} />
          </div>

          <h2 className="text-2xl font-medium mb-3" style={{ color: 'var(--brand-foreground)' }}>
            Validation réussie
          </h2>
          <p className="text-gray-600 mb-8">
            Documents synchronisés avec le DPI en toute sécurité
          </p>

          <div className="bg-gray-50 rounded p-4 mb-8 text-sm text-left" style={{ borderRadius: '4px' }}>
            <div className="space-y-2 text-gray-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} style={{ color: 'var(--color-success-foreground)' }} />
                <span>Note SOAP ajoutée au dossier patient</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} style={{ color: 'var(--color-success-foreground)' }} />
                <span>Ordonnance transmise à la pharmacie</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} style={{ color: 'var(--color-success-foreground)' }} />
                <span>Adressage transmis de manière sécurisée</span>
              </div>
            </div>
          </div>

          <button
            onClick={onReturnToPatients}
            className="w-full py-3 text-white font-medium rounded transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--brand)', borderRadius: '4px' }}
          >
            Retour à la liste des patients
          </button>
        </div>
      </div>
    </div>
  );
}
