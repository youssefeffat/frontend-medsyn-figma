import { Mic, Square } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ActiveListeningProps {
  patientName: string;
  onStop: () => void;
}

export function ActiveListening({ patientName, onStop }: ActiveListeningProps) {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex items-center justify-center" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="max-w-2xl w-full px-8">
        <div className="bg-white rounded p-12 text-center" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p className="text-sm text-gray-600 mb-6">Recording consultation for</p>
          <h2 className="text-2xl font-medium mb-12" style={{ color: '#1A2B42' }}>
            {patientName}
          </h2>

          <div className="mb-12">
            <div className="w-32 h-32 rounded-full mx-auto mb-8 flex items-center justify-center" style={{ backgroundColor: '#1A2B42' }}>
              <Mic size={56} className="text-white" />
            </div>

            <div className="text-5xl font-medium mb-2" style={{ color: '#1A2B42' }}>
              {formatTime(elapsedTime)}
            </div>
            <p className="text-sm text-gray-600">Listening...</p>
          </div>

          <div className="bg-gray-50 rounded p-4 mb-8 text-sm text-gray-700" style={{ borderRadius: '4px' }}>
            Speak naturally. Medsyn'AI is capturing and processing your consultation in real-time.
          </div>

          <button
            onClick={onStop}
            className="px-8 py-3 bg-red-600 text-white font-medium rounded transition-colors hover:bg-red-700 flex items-center justify-center gap-2 mx-auto"
            style={{ borderRadius: '4px' }}
          >
            <Square size={20} fill="white" />
            STOP RECORDING
          </button>
        </div>
      </div>
    </div>
  );
}
