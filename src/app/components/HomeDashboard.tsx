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
    medicalHistory: ['Aucune pathologie chronique', 'Appendicectomie antérieure (2019)']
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
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <h1 className="text-2xl font-medium mb-1" style={{ color: '#1A2B42' }}>
          Accueil
        </h1>
        <p className="text-sm text-gray-600">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="flex-1 overflow-hidden flex">
        <div className="w-1/3 border-r border-gray-200 bg-white overflow-auto">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} style={{ color: '#1A2B42' }} />
              <h2 className="font-medium" style={{ color: '#1A2B42' }}>Planning du jour</h2>
            </div>

            <div className="space-y-2">
              {todayAppointments.map((appointment) => (
                <button
                  key={appointment.id}
                  onClick={() => setActiveAppointmentId(appointment.id)}
                  className={`w-full text-left p-4 rounded transition-all ${
                    activeAppointmentId === appointment.id
                      ? 'text-white'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  style={{
                    borderRadius: '4px',
                    backgroundColor: activeAppointmentId === appointment.id ? '#1A2B42' : undefined
                  }}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    activeAppointmentId === appointment.id ? 'text-white' : 'text-gray-600'
                  }`}>
                    {appointment.time}
                  </div>
                  <div className={`font-medium ${
                    activeAppointmentId === appointment.id ? 'text-white' : ''
                  }`} style={{ color: activeAppointmentId === appointment.id ? 'white' : '#1A2B42' }}>
                    {appointment.patientName}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-3xl">
            <div className="bg-white rounded p-8 mb-6" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-medium mb-2" style={{ color: '#1A2B42' }}>
                    {activeAppointment.patientName}
                  </h2>
                  <div className="flex gap-6 text-sm text-gray-600">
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
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded" style={{ borderRadius: '4px' }}>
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
                        className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 p-3 rounded"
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
              className="w-full py-5 text-white font-medium rounded transition-colors hover:opacity-90 text-lg"
              style={{ backgroundColor: '#2D8B57', borderRadius: '4px' }}
            >
              DÉMARRER L'ENREGISTREMENT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
