import { Mic } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ActiveListeningProps {
  patientName: string;
  onStop: () => void;
}

export function ActiveListening({ patientName, onStop }: ActiveListeningProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [visibleCharacters, setVisibleCharacters] = useState(0);
  const liveReportTemplate = `COMPTE RENDU EN DIRECT\n\nMotif : Consultation de suivi pour céphalées persistantes.\n\nObservations en cours :\n- Douleur frontale pulsatile depuis 72 heures\n- Intensité initiale estimée à 6/10\n- Pas de troubles visuels ni nausées rapportés\n\nExamen clinique (dictée en direct) :\n- Constantes hémodynamiques stables\n- Examen neurologique sans déficit focal\n\nHypothèses :\n- Céphalée de tension probable\n- À surveiller : migraine sans aura\n\nPlan proposé :\n- Antalgique de palier 1 si besoin\n- Conseils hygiène du sommeil\n- Réévaluation si persistance des symptômes\n`;
  const waveBars = [
    { delay: 0, duration: 0.9 },
    { delay: 0.1, duration: 1.1 },
    { delay: 0.2, duration: 0.8 },
    { delay: 0.3, duration: 1.2 },
    { delay: 0.4, duration: 0.95 },
    { delay: 0.5, duration: 1.05 },
    { delay: 0.6, duration: 0.85 },
    { delay: 0.7, duration: 1.15 },
    { delay: 0.8, duration: 0.9 },
  ];

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const typingInterval = setInterval(() => {
      setVisibleCharacters((previous) => {
        if (previous >= liveReportTemplate.length) {
          return previous;
        }
        return previous + 1;
      });
    }, 70);

    return () => clearInterval(typingInterval);
  }, [isRecording, liveReportTemplate.length]);

  const handleMainButton = () => {
    if (!isRecording) {
      setElapsedTime(0);
      setVisibleCharacters(0);
      setIsRecording(true);
      return;
    }

    onStop();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col items-center justify-center px-8 py-6 overflow-hidden" style={{ backgroundColor: '#F5F7FA' }}>
      <p className="text-sm text-gray-600 mb-2">Consultation de</p>
      <h2 className="text-3xl font-medium mb-8" style={{ color: '#1A2B42' }}>
        {patientName}
      </h2>

      <div className="w-full max-w-7xl flex items-center justify-center gap-8">
        <div
          className="transition-all duration-700 ease-out flex-shrink-0"
          style={{
            transform: isRecording ? 'translateX(-56px)' : 'translateX(0px)',
          }}
        >
          <button
            onClick={handleMainButton}
            className="rounded-full text-white flex flex-col items-center justify-center transition-all duration-700 ease-out hover:opacity-95"
            style={{
              width: isRecording ? '360px' : '500px',
              height: isRecording ? '360px' : '500px',
              backgroundColor: isRecording ? '#DC2626' : '#1A2B42',
              boxShadow: isRecording
                ? '0 18px 40px rgba(220, 38, 38, 0.35)'
                : '0 18px 40px rgba(26, 43, 66, 0.25)',
            }}
            aria-label={isRecording ? 'Arrêter l\'enregistrement' : 'Démarrer l\'enregistrement'}
          >
            <Mic size={isRecording ? 86 : 110} className={isRecording ? 'animate-pulse' : ''} />
            <div className="mt-4 text-xl font-medium text-center px-8 leading-snug">
              {isRecording ? 'ENREGISTREMENT EN COURS' : 'APPUYER POUR ENREGISTRER'}
            </div>
            <div className="mt-2 text-base opacity-90">
              {isRecording ? formatTime(elapsedTime) : 'Micro prêt'}
            </div>

            {isRecording && (
              <div className="h-14 flex items-end justify-center gap-1 mt-4" aria-label="Visualisation audio en cours">
                {waveBars.map((bar, index) => (
                  <div
                    key={index}
                    className="w-2"
                    style={{
                      height: '18px',
                      borderRadius: '9999px',
                      backgroundColor: '#FFFFFF',
                      transformOrigin: 'bottom',
                      animation: `audio-wave ${bar.duration}s ease-in-out ${bar.delay}s infinite`,
                    }}
                  />
                ))}
              </div>
            )}
          </button>
        </div>

        <div
          className="transition-all duration-700 ease-out overflow-hidden"
          style={{
            width: isRecording ? '560px' : '0px',
            opacity: isRecording ? 1 : 0,
            transform: isRecording ? 'translateX(0px)' : 'translateX(30px)',
          }}
        >
          <div
            className="rounded-2xl p-6 h-[420px]"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid rgba(26,43,66,0.12)',
              boxShadow: '0 14px 32px rgba(26,43,66,0.12)',
            }}
          >
            <div className="text-sm font-medium mb-3" style={{ color: '#1A2B42' }}>
              Compte rendu généré en temps réel
            </div>
            <div
              className="rounded-xl p-4 h-[350px] overflow-auto text-sm leading-7 whitespace-pre-wrap"
              style={{
                backgroundColor: '#F5F7FA',
                color: '#1A2B42',
              }}
            >
              {liveReportTemplate.slice(0, visibleCharacters)}
              <span
                className="inline-block ml-0.5 align-middle"
                style={{
                  width: '8px',
                  height: '20px',
                  backgroundColor: '#2D8B57',
                  animation: 'cursor-blink 1s step-start infinite',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-700 mt-5 text-center">
        {isRecording
          ? 'L’enregistrement est actif : le compte rendu se remplit automatiquement en parallèle.'
          : 'Appuyez sur le grand bouton micro pour démarrer l’enregistrement.'}
      </p>

      <style>{`
        @keyframes audio-wave {
          0%, 100% {
            transform: scaleY(0.35);
            opacity: 0.5;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }

        @keyframes cursor-blink {
          0%, 50% {
            opacity: 1;
          }
          51%, 100% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
