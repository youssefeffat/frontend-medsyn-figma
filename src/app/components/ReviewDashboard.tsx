import { CheckCircle2, FileText, Pill, Send } from 'lucide-react';
import { useState } from 'react';

interface ReviewDashboardProps {
  patientName: string;
  onValidate: () => void;
}

export function ReviewDashboard({ patientName, onValidate }: ReviewDashboardProps) {
  const [soapNote, setSoapNote] = useState(`SUBJECTIVE:
Patient presents with persistent headache for 3 days. Reports throbbing pain in frontal region, rated 6/10. No nausea or visual disturbances. Sleep quality has been poor.

OBJECTIVE:
Vital Signs: BP 128/82, HR 76, Temp 36.8°C
Alert and oriented, no acute distress
Neurological exam: CN II-XII intact, no focal deficits
Fundoscopic exam: No papilledema

ASSESSMENT:
Tension-type headache, likely stress-related
Rule out migraine without aura

PLAN:
1. Ibuprofen 400mg PO TID PRN
2. Sleep hygiene counseling
3. Stress management techniques
4. Follow-up in 1 week if symptoms persist
5. Return immediately if severe symptoms develop`);

  const [prescription, setPrescription] = useState(`Ibuprofen 400mg
Sig: Take 1 tablet by mouth three times daily as needed for headache
Disp: 30 tablets
Refills: 0

Instructions:
- Take with food to minimize gastric irritation
- Do not exceed 1200mg in 24 hours
- Discontinue if symptoms resolve`);

  const [referral, setReferral] = useState(`Referral to Neurology

Reason: Persistent headache pattern requiring specialist evaluation

Clinical Summary:
${patientName} is a patient with recurrent headaches over the past month. Initial management with OTC analgesics provided minimal relief. No red flag symptoms present, but specialty consultation recommended for comprehensive headache workup and management optimization.

Requested Services:
- Neurological examination
- Consider imaging if clinically indicated
- Headache disorder classification
- Treatment plan optimization`);

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: '#F5F7FA' }}>
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <h1 className="text-2xl font-medium mb-2" style={{ color: '#1A2B42' }}>
          Review & Validate
        </h1>
        <p className="text-sm text-gray-600">
          Consultation for {patientName}
        </p>
      </div>

      <div className="flex-1 overflow-auto px-8 py-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="bg-white rounded p-6 border border-gray-200" style={{ borderRadius: '4px' }}>
            <div className="flex items-center gap-3 mb-4">
              <FileText size={20} style={{ color: '#1A2B42' }} />
              <h3 className="font-medium" style={{ color: '#1A2B42' }}>Consultation Summary (SOAP)</h3>
            </div>
            <textarea
              value={soapNote}
              onChange={(e) => setSoapNote(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-sm"
              style={{ borderRadius: '4px', backgroundColor: '#F5F7FA', minHeight: '320px' }}
            />
          </div>

          <div className="bg-white rounded p-6 border border-gray-200" style={{ borderRadius: '4px' }}>
            <div className="flex items-center gap-3 mb-4">
              <Pill size={20} style={{ color: '#1A2B42' }} />
              <h3 className="font-medium" style={{ color: '#1A2B42' }}>Drafted Prescription</h3>
            </div>
            <textarea
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-sm"
              style={{ borderRadius: '4px', backgroundColor: '#F5F7FA', minHeight: '180px' }}
            />
          </div>

          <div className="bg-white rounded p-6 border border-gray-200" style={{ borderRadius: '4px' }}>
            <div className="flex items-center gap-3 mb-4">
              <Send size={20} style={{ color: '#1A2B42' }} />
              <h3 className="font-medium" style={{ color: '#1A2B42' }}>Referral Letters</h3>
            </div>
            <textarea
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-sm"
              style={{ borderRadius: '4px', backgroundColor: '#F5F7FA', minHeight: '220px' }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-8 py-6">
        <div className="max-w-5xl mx-auto flex justify-end">
          <button
            onClick={onValidate}
            className="px-8 py-3 text-white font-medium rounded transition-colors hover:opacity-90 flex items-center gap-2"
            style={{ backgroundColor: '#2D8B57', borderRadius: '4px' }}
          >
            <CheckCircle2 size={20} />
            VALIDATE & SYNC TO EHR
          </button>
        </div>
      </div>
    </div>
  );
}
