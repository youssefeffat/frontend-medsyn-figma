import { CheckCircle2, FileText, Pill, Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import * as api from '../../lib/api';

interface ReviewDashboardProps {
  patientName: string;
  onValidate: () => void;
  initialReport?: any;
  initialPrescription?: string;
  initialJobId?: string;
}

export function ReviewDashboard({ patientName, onValidate, initialReport, initialPrescription }: ReviewDashboardProps) {
  const [soapNote, setSoapNote] = useState(`SUBJECTIF :
Le patient présente des céphalées persistantes depuis 3 jours. Il décrit une douleur pulsatile frontale, évaluée à 6/10. Pas de nausées ni de troubles visuels. Qualité du sommeil altérée.

OBJECTIF :
Signes vitaux : TA 128/82, FC 76, Temp 36,8°C
Patient vigilant et orienté, sans détresse aiguë
Examen neurologique : nerfs crâniens II-XII intacts, pas de déficit focal
Fond d'œil : pas d'œdème papillaire

ÉVALUATION :
Céphalée de tension, probablement liée au stress
Éliminer une migraine sans aura

PLAN :
1. Ibuprofène 400 mg per os, 3 fois/jour si besoin
2. Conseils d'hygiène du sommeil
3. Techniques de gestion du stress
4. Suivi dans 1 semaine si persistance des symptômes
5. Revenir immédiatement en cas de symptômes sévères`);

  const [prescription, setPrescription] = useState(`Ibuprofène 400 mg
Posologie : Prendre 1 comprimé par voie orale trois fois par jour si besoin pour céphalée
Quantité : 30 comprimés
Renouvellements : 0

Instructions :
- Prendre avec de la nourriture pour limiter l'irritation gastrique
- Ne pas dépasser 1200 mg sur 24 heures
- Arrêter si les symptômes disparaissent`);

  const [referral, setReferral] = useState(`Adresse à la neurologie

Motif : Céphalées persistantes nécessitant une évaluation spécialisée

Résumé clinique :
${patientName} présente des céphalées récurrentes depuis le mois dernier. La prise en charge initiale par antalgiques en automédication a apporté un soulagement limité. Aucun signe d'alarme identifié, mais une consultation spécialisée est recommandée pour un bilan céphalalgique complet et une optimisation du traitement.

Prestations demandées :
- Examen neurologique
- Envisager une imagerie si indiqué cliniquement
- Classification du trouble céphalalgique
- Optimisation du plan thérapeutique`);

  // populate fields from initialReport when available
  useEffect(() => {
    if (initialReport) {
      try {
        const r = initialReport.compte_rendu || initialReport;
        const summaryParts: string[] = [];
        if (r.motif_consultation) summaryParts.push(`Motif : ${r.motif_consultation}`);
        if (r.anamnese) summaryParts.push(`Anamnèse : ${r.anamnese}`);
        if (r.examen_clinique) summaryParts.push(`Examen clinique : ${r.examen_clinique}`);
        if (r.diagnostic) summaryParts.push(`Diagnostic : ${r.diagnostic}`);
        if (r.traitement) summaryParts.push(`Traitement : ${Array.isArray(r.traitement) ? r.traitement.join(', ') : r.traitement}`);
        if (r.resume_global) summaryParts.push(`Résumé : ${r.resume_global}`);

        setSoapNote((prev) => summaryParts.join('\n\n') || prev);
        if (initialPrescription || initialReport.ordonnance) {
          setPrescription(initialPrescription || initialReport.ordonnance || '');
        }
        // referral left as default unless provided in report
      } catch (err) {
        // ignore
      }
    }
  }, [initialReport, initialPrescription]);

  // If no initialReport provided but `jobId` is in the route params, fetch the result
  const params = useParams();
  useEffect(() => {
    const id = params.jobId || initialJobId;
    if (!initialReport && id) {
      let cancelled = false;
      (async () => {
        try {
          const result = await api.getResult(id as string);
          if (cancelled) return;
          const r = result.compte_rendu || result;
          const summaryParts: string[] = [];
          if (r.motif_consultation) summaryParts.push(`Motif : ${r.motif_consultation}`);
          if (r.anamnese) summaryParts.push(`Anamnèse : ${r.anamnese}`);
          if (r.examen_clinique) summaryParts.push(`Examen clinique : ${r.examen_clinique}`);
          if (r.diagnostic) summaryParts.push(`Diagnostic : ${r.diagnostic}`);
          if (r.traitement) summaryParts.push(`Traitement : ${Array.isArray(r.traitement) ? r.traitement.join(', ') : r.traitement}`);
          if (r.resume_global) summaryParts.push(`Résumé : ${r.resume_global}`);

          setSoapNote(summaryParts.join('\n\n'));
          if (result.ordonnance) setPrescription(result.ordonnance);
        } catch (err) {
          console.error('Failed to fetch job result for ReviewDashboard', err);
        }
      })();

      return () => { cancelled = true; };
    }
  }, [params.jobId, initialJobId, initialReport]);

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: 'var(--color-accent)' }}>
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <h1 className="text-2xl font-medium mb-2" style={{ color: 'var(--brand-foreground)' }}>
          Revue et validation
        </h1>
        <p className="text-sm text-gray-600">
          Consultation de {patientName}
        </p>
      </div>

      <div className="flex-1 overflow-auto px-8 py-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="bg-white rounded p-6 border border-gray-200" style={{ borderRadius: '4px' }}>
            <div className="flex items-center gap-3 mb-4">
              <FileText size={20} style={{ color: 'var(--brand-foreground)' }} />
              <h3 className="font-medium" style={{ color: 'var(--brand-foreground)' }}>Résumé de consultation (SOAP)</h3>
            </div>
            <textarea
              value={soapNote}
              onChange={(e) => setSoapNote(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-sm"
              style={{ borderRadius: '4px', backgroundColor: 'var(--color-accent)', minHeight: '320px' }}
            />
          </div>

          <div className="bg-white rounded p-6 border border-gray-200" style={{ borderRadius: '4px' }}>
            <div className="flex items-center gap-3 mb-4">
              <Pill size={20} style={{ color: 'var(--brand-foreground)' }} />
              <h3 className="font-medium" style={{ color: 'var(--brand-foreground)' }}>Ordonnance rédigée</h3>
            </div>
            <textarea
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-sm"
              style={{ borderRadius: '4px', backgroundColor: 'var(--color-accent)', minHeight: '180px' }}
            />
          </div>

          <div className="bg-white rounded p-6 border border-gray-200" style={{ borderRadius: '4px' }}>
            <div className="flex items-center gap-3 mb-4">
              <Send size={20} style={{ color: 'var(--brand-foreground)' }} />
              <h3 className="font-medium" style={{ color: 'var(--brand-foreground)' }}>Lettres d'adressage</h3>
            </div>
            <textarea
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              className="w-full p-4 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono text-sm"
              style={{ borderRadius: '4px', backgroundColor: 'var(--color-accent)', minHeight: '220px' }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-8 py-6">
        <div className="max-w-5xl mx-auto flex justify-end">
          <div className="flex gap-3">
            {initialJobId && (
              <button
                onClick={async () => {
                  try {
                    const api = await import('../../lib/api');
                    const { blob, filename } = await api.generateDocument(initialJobId, 'compte_rendu');
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename || 'compte_rendu.docx';
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                  } catch (err) {
                    console.error(err);
                    alert('Erreur lors du téléchargement du document');
                  }
                }}
                className="px-6 py-3 bg-slate-700 text-white rounded"
              >
                Télécharger (.docx)
              </button>
            )}

            <button
              onClick={onValidate}
              className="px-10 py-4 text-white font-semibold rounded transition-all duration-300 hover:opacity-95 hover:scale-[1.02] flex items-center gap-3"
              style={{
                backgroundColor: 'var(--color-destructive)',
                borderRadius: '10px',
                boxShadow: '0 12px 28px rgba(220, 38, 38, 0.35)'
              }}
            >
              <CheckCircle2 size={22} />
              SIGNER ET VALIDER LE DOCUMENT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
