import { Play } from 'lucide-react';

interface ConsultationPrepProps {
  patientName: string;
  onStart: () => void;
}

export function ConsultationPrep({ patientName, onStart }: ConsultationPrepProps) {
  return (
    <div className="h-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-accent)' }}>
      <div className="max-w-2xl w-full px-8">
        <div className="bg-white rounded p-12 text-center" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div className="mb-8">
            <div className="w-24 h-24 rounded-full mx-auto mb-4" style={{ backgroundColor: 'var(--color-muted)' }}>
              <div className="w-full h-full flex items-center justify-center text-3xl font-medium" style={{ color: 'var(--brand-foreground)' }}>
                {patientName.split(' ').map(n => n[0]).join('')}
              </div>
            </div>
            <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--brand-foreground)' }}>
              {patientName}
            </h2>
            <p className="text-gray-600">Prêt à commencer la consultation</p>
          </div>

          <div className="bg-gray-50 rounded p-6 mb-8" style={{ borderRadius: '4px' }}>
            <p className="text-sm text-gray-700 mb-4">
              Cliquez sur DÉMARRER pour commencer l'enregistrement vocal. Medsyn'AI écoutera et transcrira toute votre consultation.
            </p>
            <div className="grid grid-cols-3 gap-4 text-xs text-gray-600">
              <div>
                <div className="font-medium text-gray-900 mb-1">Sécurisé</div>
                <div>Conforme HDS</div>
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-1">Confidentiel</div>
                <div>Chiffré de bout en bout</div>
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-1">Précis</div>
                <div>Terminologie médicale</div>
              </div>
            </div>
          </div>

          <button
            onClick={onStart}
            className="w-full py-4 text-white font-medium rounded transition-colors hover:opacity-90 flex items-center justify-center gap-3 text-lg"
            style={{ backgroundColor: 'var(--color-success-foreground)', borderRadius: '4px' }}
          >
            <Play size={24} fill="white" />
            DÉMARRER LA CONSULTATION
          </button>
        </div>
      </div>
    </div>
  );
}
