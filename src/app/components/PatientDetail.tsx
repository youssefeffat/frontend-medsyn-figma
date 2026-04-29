import { ArrowLeft, Calendar, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface PatientDetailProps {
  patientId?: string;
  onBack?: () => void;
  onStartConsultation?: () => void;
}

const patientData: Record<string, any> = {
  '1': {
    name: 'Abdoullah Ichou',
    dob: '2002-03-15',
    id: 'P-2024-001',
    allergies: ['Penicillin', 'Latex'],
    conditions: ['Hypertension', 'Diabète de type 2'],
    consultations: [
      { date: '2026-04-20', type: 'Suivi', chief: 'Contrôle de la pression artérielle' },
      { date: '2026-03-15', type: 'Routine', chief: 'Prise en charge du diabète' },
      { date: '2026-02-10', type: 'Suivi', chief: 'Contrôle post-opératoire' }
    ]
  },
  '2': {
    name: 'Jean Martin',
    dob: '1978-07-22',
    id: 'P-2024-002',
    allergies: ['Aucune'],
    conditions: ['Asthme'],
    consultations: [
      { date: '2026-04-19', type: 'Urgente', chief: 'Exacerbation d\'asthme' },
      { date: '2026-01-20', type: 'Routine', chief: 'Bilan annuel' }
    ]
  }
};

export function PatientDetail({ patientId, onBack, onStartConsultation }: PatientDetailProps) {
  const [activeTab, setActiveTab] = useState<'consultations' | 'documents'>('consultations');
  const params = useParams();
  const navigate = useNavigate();
  const id = patientId || params.id || '1';
  const patient = patientData[id] || patientData['1'];

  // fallback navigation handlers when props are not provided
  const handleBack = () => {
    if (onBack) return onBack();
    navigate('/patients');
  };

  const handleStartConsultation = () => {
    if (onStartConsultation) return onStartConsultation();
    navigate('/consultation/prep');
  };

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={16} />
          Retour aux patients
        </button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-medium mb-2" style={{ color: '#1A2B42' }}>
              {patient.name}
            </h1>
            <div className="flex gap-6 text-sm text-gray-600">
              <div>
                <span className="font-medium">Date de naissance :</span> {new Date(patient.dob).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div>
                <span className="font-medium">ID patient :</span> {patient.id}
              </div>
            </div>
            <div className="mt-3 flex gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Allergies :</span>{' '}
                <span className="text-red-600">{patient.allergies.join(', ')}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Pathologies :</span>{' '}
                <span className="text-gray-600">{patient.conditions.join(', ')}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onStartConsultation}
            className="px-6 py-2.5 text-white font-medium rounded transition-colors hover:opacity-90"
            style={{ backgroundColor: '#2D8B57', borderRadius: '4px' }}
          >
            Nouvelle consultation
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 px-8">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('consultations')}
            className={`py-3 px-1 border-b-2 transition-colors font-medium text-sm ${
              activeTab === 'consultations'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Consultations
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`py-3 px-1 border-b-2 transition-colors font-medium text-sm ${
              activeTab === 'documents'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Documents
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-8 py-6">
        {activeTab === 'consultations' && (
          <div className="space-y-4">
            {patient.consultations.map((consultation: any, index: number) => (
              <div
                key={index}
                className="bg-white rounded p-5 border border-gray-200"
                style={{ borderRadius: '4px' }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Calendar size={20} className="text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-medium" style={{ color: '#1A2B42' }}>
                          Consultation {consultation.type.toLowerCase()}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {new Date(consultation.date).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      <span
                        className="px-2.5 py-1 rounded text-xs font-medium"
                        style={{
                          borderRadius: '4px',
                          backgroundColor: '#D1FAE5',
                          color: '#065F46'
                        }}
                      >
                        Terminée
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Motif principal :</span> {consultation.chief}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="bg-white rounded p-8 text-center" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <FileText size={48} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Aucun document disponible</p>
          </div>
        )}
      </div>
    </div>
  );
}
