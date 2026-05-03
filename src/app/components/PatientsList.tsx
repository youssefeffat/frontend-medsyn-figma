import { Search, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Patient {
  id: string;
  name: string;
  lastConsultation: string;
  syncStatus: 'synced' | 'pending';
}

interface PatientsListProps {
  onSelectPatient: (patientId: string) => void;
}

const mockPatients: Patient[] = [
  { id: '1', name: 'Abdoullah Ichou', lastConsultation: '2026-04-20', syncStatus: 'synced' },
  { id: '2', name: 'Jean Martin', lastConsultation: '2026-04-19', syncStatus: 'synced' },
  { id: '3', name: 'Sophie Laurent', lastConsultation: '2026-04-18', syncStatus: 'pending' },
  { id: '4', name: 'Pierre Bernard', lastConsultation: '2026-04-17', syncStatus: 'synced' },
  { id: '5', name: 'Isabelle Petit', lastConsultation: '2026-04-15', syncStatus: 'synced' },
  { id: '6', name: 'Luc Moreau', lastConsultation: '2026-04-14', syncStatus: 'pending' },
];

export function PatientsList({ onSelectPatient }: PatientsListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPatients = mockPatients.filter(patient =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <h1 className="text-2xl font-medium mb-6" style={{ color: '#1A2B42' }}>Patients</h1>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher un patient par nom..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#1d2e6b]"
            style={{ borderRadius: '4px', backgroundColor: '#F5F7FA' }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto px-8 py-6">
        <div className="bg-white rounded" style={{ borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div className="border-b border-gray-200">
            <div className="grid grid-cols-12 gap-4 px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">
              <div className="col-span-5">Nom du patient</div>
              <div className="col-span-3">Dernière consultation</div>
              <div className="col-span-3">Statut</div>
              <div className="col-span-1"></div>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredPatients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => onSelectPatient(patient.id)}
                className="w-full grid grid-cols-12 gap-4 px-6 py-4 hover:bg-gray-50 transition-colors text-left items-center"
              >
                <div className="col-span-5 font-medium" style={{ color: '#1A2B42' }}>
                  {patient.name}
                </div>
                <div className="col-span-3 text-sm text-gray-600">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>
                      {new Date(patient.lastConsultation).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
                <div className="col-span-3">
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium"
                    style={{
                      borderRadius: '4px',
                      backgroundColor: patient.syncStatus === 'synced' ? '#EAF1FF' : '#F3F4F6',
                      color: patient.syncStatus === 'synced' ? '#1d2e6b' : '#6B7280'
                    }}
                  >
                    {patient.syncStatus === 'synced' ? 'Synchronisé au DPI' : 'En attente'}
                  </span>
                </div>
                <div className="col-span-1 flex justify-end">
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
