import { Loader2 } from 'lucide-react';

export function BackendProcessing() {
  return (
    <div className="h-full flex items-center justify-center" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="text-center">
        <Loader2 size={56} className="mx-auto mb-6 animate-spin" style={{ color: '#1A2B42' }} />
        <h2 className="text-xl font-medium mb-2" style={{ color: '#1A2B42' }}>
          Traitement IA de la consultation
        </h2>
        <p className="text-gray-600">Génération de la documentation clinique...</p>
      </div>
    </div>
  );
}
