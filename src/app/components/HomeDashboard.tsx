import { Clock, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface Appointment {
  id: string;
  time: string;
  patientId: string;
  patientName: string;
  age: number;
  reason: string;
  medicalHistory: string[];
  isFirstTime?: boolean;
}

interface HomeDashboardProps {
  onStartRecording: (patientName: string) => void;
}

const todayAppointments: Appointment[] = [
  {
    id: 'apt1',
    time: '09:00',
    patientId: '1',
    patientName: 'Abdoullah Ichou',
    age: 24,
    reason: 'Consultation de suivi pour la prise en charge de l\'hypertension',
    medicalHistory: ['Hypertension (diagnostiquée en 2018)', 'Diabète de type 2 (diagnostiqué en 2020)', 'Allergie à la pénicilline']
  },
  {
    id: 'apt2',
    time: '09:30',
    patientId: '2',
    patientName: 'Jean Martin',
    age: 48,
    reason: 'Évaluation d\'une exacerbation d\'asthme',
    medicalHistory: ['Asthme (diagnostiqué en 2015)', 'Allergies saisonnières']
  },
  {
    id: 'apt3',
    time: '10:15',
    patientId: '3',
    patientName: 'Sophie Laurent',
    age: 35,
    reason: 'Examen médical annuel',
    medicalHistory: ['Aucune pathologie chronique', 'Appendicectomie antérieure (2019)'],
    isFirstTime: true
  },
  {
    id: 'apt4',
    time: '11:00',
    patientId: '4',
    patientName: 'Pierre Bernard',
    age: 52,
    reason: 'Consultation pour lombalgie',
    medicalHistory: ['Lombalgie chronique', 'Arthrose']
  },
  {
    id: 'apt5',
    time: '14:00',
    patientId: '5',
    patientName: 'Isabelle Petit',
    age: 44,
    reason: 'Contrôle de routine du diabète',
    medicalHistory: ['Diabète de type 1 (diagnostiqué en 2005)', 'Hypothyroïdie']
  }
];

export function HomeDashboard({ onStartRecording }: HomeDashboardProps) {
  const [activeAppointmentId, setActiveAppointmentId] = useState('apt1');

  const activeAppointment = todayAppointments.find(apt => apt.id === activeAppointmentId) || todayAppointments[0];

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="bg-white border-b border-gray-200 px-4 py-4 md:px-8 md:py-6">
        <h1 className="text-2xl font-medium mb-1" style={{ color: '#1A2B42' }}>
          Accueil
        </h1>
        <p className="text-sm text-gray-600">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/3 w-full md:border-r md:border-gray-200 border-b md:border-b-0 bg-white overflow-auto">
          <div className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} style={{ color: '#1A2B42' }} />
              <h2 className="font-medium" style={{ color: '#1A2B42' }}>Planning du jour</h2>
            </div>

            <div>
              {/* Desktop vertical list */}
              <div className="hidden md:block space-y-2">
                {todayAppointments.map((appointment) => (
                  <button
                    key={appointment.id}
                    onClick={() => setActiveAppointmentId(appointment.id)}
                    className={`w-full text-left p-4 rounded transition-all ${
                      activeAppointmentId === appointment.id ? 'text-white' : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    style={{
                      borderRadius: '4px',
                      backgroundColor: activeAppointmentId === appointment.id ? '#1A2B42' : undefined
                    }}
                  >
                    <div className={`text-sm font-medium mb-1 ${activeAppointmentId === appointment.id ? 'text-white' : 'text-gray-600'}`}>
                      {appointment.time}
                    </div>
                    <div className={`font-medium ${activeAppointmentId === appointment.id ? 'text-white' : ''}`} style={{ color: activeAppointmentId === appointment.id ? 'white' : '#1A2B42' }}>
                      {appointment.patientName}
                    </div>
                  </button>
                ))}
              </div>

              {/* Mobile horizontal carousel */}
              <div className="md:hidden">
                <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory py-2 -mx-4 px-4">
                  {todayAppointments.map((appointment) => {
                    const active = activeAppointmentId === appointment.id;
                    return (
                      <button
                        key={appointment.id}
                        onClick={() => setActiveAppointmentId(appointment.id)}
                        className={`flex-shrink-0 w-56 sm:w-64 snap-start rounded transition-all p-3 ${active ? 'text-white' : 'bg-gray-50 hover:bg-gray-100'}`}
                        style={{
                          borderRadius: '8px',
                          backgroundColor: active ? '#1A2B42' : undefined,
                          minHeight: '64px'
                        }}
                      >
                        <div className={`text-sm font-medium mb-1 ${active ? 'text-white' : 'text-gray-600'}`}>
                          {appointment.time}
                        </div>
                        <div className={`font-medium truncate ${active ? 'text-white' : ''}`} style={{ color: active ? 'white' : '#1A2B42' }}>
                          {appointment.patientName}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded p-4 md:p-8 mb-6" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-lg md:text-2xl font-medium" style={{ color: '#1A2B42' }}>
                      {activeAppointment.patientName}
                    </h2>
                    {activeAppointment.isFirstTime && (
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-[0.08em]"
                        style={{ backgroundColor: '#ffd944', color: '#1d2e6b' }}
                      >
                        Première visite
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Âge :</span> {activeAppointment.age}
                    </div>
                    <div>
                      <span className="font-medium">Heure :</span> {activeAppointment.time}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-2" style={{ color: '#1A2B42' }}>
                    Motif de consultation
                  </h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-2 md:p-3 rounded" style={{ borderRadius: '4px' }}>
                    {activeAppointment.reason}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-2" style={{ color: '#1A2B42' }}>
                    Antécédents médicaux
                  </h3>
                  <div className="space-y-2">
                    {activeAppointment.medicalHistory.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 p-2 md:p-3 rounded"
                        style={{ borderRadius: '4px' }}
                      >
                        <AlertCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#1A2B42' }} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onStartRecording(activeAppointment.patientName)}
              className="w-full py-3 md:py-5 text-white font-medium rounded transition-colors hover:opacity-90 text-base md:text-lg"
              style={{ backgroundColor: 'var(--brand)', borderRadius: '4px' }}
            >
              DÉMARRER L'ENREGISTREMENT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
