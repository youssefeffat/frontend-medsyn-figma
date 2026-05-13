import { CheckCircle2, FileText, Pill, Send, RefreshCcw, Download, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import { useParams } from 'react-router-dom';
import * as api from '../../lib/api';

interface ReviewDashboardProps {
  patientName: string;
  onValidate: () => void;
  initialReport?: any;
  initialPrescription?: string;
  initialJobId?: string;
}

type LineItem = {
  id: string;
  text: string;
  deleted?: boolean;
};

type SectionBlock = {
  id: string;
  title: string;
  lines: LineItem[];
};

type DocumentBlock = {
  id: string;
  name: string;
  sections: SectionBlock[];
};

const DEFAULT_INPUT = (patientName: string) => [
  {
    name: 'Compte rendu de consultation',
    sections: [
      { title: 'Motif', lines: [] },
      { title: 'Anamnèse', lines: [] },
      { title: 'Examen clinique', lines: [] },
      { title: 'Diagnostic', lines: [] },
      { title: 'Traitement', lines: [] },
      { title: 'Résumé', lines: [] },
    ],
  },
  {
    name: 'Ordonnance',
    sections: [
      { title: 'Médicaments', lines: [] },
      { title: 'Examens complémentaires', lines: [] },
      { title: 'Recommandations', lines: [] },
    ],
  },
  {
    name: 'Lettre de correspondance',
    sections: [
      { title: 'Objet', lines: [] },
      { title: 'Contexte clinique', lines: [] },
      { title: 'Conclusion', lines: [] },
    ],
  },
];

const uid = () => crypto.randomUUID();

const fromInput = (inputJson: Array<{ name: string; sections: Array<{ title: string; lines: string[] }> }>): DocumentBlock[] =>
  inputJson.map((doc) => ({
    id: uid(),
    name: doc.name,
    sections: doc.sections.map((sec) => ({
      id: uid(),
      title: sec.title,
      lines: (sec.lines?.length ? sec.lines : ['']).map((text) => ({ id: uid(), text, deleted: false })),
    })),
  }));

const toOutput = (docs: DocumentBlock[]) =>
  docs.map((doc) => ({
    name: doc.name,
    sections: doc.sections.map((sec) => ({
      title: sec.title,
      lines: sec.lines.filter((l) => !l.deleted).map((l) => l.text),
    })),
  }));

function LineRow({
  line,
  inputRef,
  onChange,
  onDelete,
  onRestore,
  onEnter,
  onBackspace,
}: {
  line: LineItem;
  inputRef: ((instance: HTMLInputElement | null) => void) | null;
  onChange: (text: string) => void;
  onDelete: () => void;
  onRestore: () => void;
  onEnter: () => void;
  onBackspace: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex items-center gap-1.5 min-h-[28px]"
    >
      <div className="w-5 flex items-center justify-center shrink-0">
        {hovered && (
          <button
            type="button"
            onClick={line.deleted ? onRestore : onDelete}
            className="flex h-4.5 w-4.5 items-center justify-center rounded-full transition-all"
            style={{
              color: line.deleted ? '#3a6ea5' : '#dc2626',
              background: line.deleted ? '#dbeafe' : '#fee2e2',
              border: 'none',
              padding: 0,
            }}
          >
            {line.deleted ? (
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                <path d="M2 5.5C2.8 3.2 5 1.5 7.5 1.5C10.5 1.5 13 4 13 7C13 10 10.5 12.5 7.5 12.5C5 12.5 2.9 11 2.1 8.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <polyline points="1,3 2,6 5,5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="10" height="10" viewBox="0 0 11 11" fill="none">
                <line x1="1" y1="1" x2="10" y2="10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="10" y1="1" x2="1" y2="10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            )}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="text"
        value={line.text}
        disabled={line.deleted}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onEnter();
          }
          if (e.key === 'Backspace' && line.text === '') {
            e.preventDefault();
            onBackspace();
          }
        }}
        placeholder="…"
        className="w-full bg-transparent border-none p-0 text-sm leading-[1.6] outline-none"
        style={{
          fontFamily: 'inherit',
          color: line.deleted ? '#dc2626' : '#1f2937',
          textDecoration: line.deleted ? 'line-through' : 'none',
          cursor: line.deleted ? 'default' : 'text',
          caretColor: '#1d4ed8',
        }}
      />
    </div>
  );
}

function DocumentCard({
  doc,
  docIndex,
  onUpdateLine,
  onDeleteLine,
  onRestoreLine,
  onAddLine,
  onRemoveLine,
  focusRef,
}: {
  doc: DocumentBlock;
  docIndex: number;
  onUpdateLine: (docIndex: number, sectionId: string, lineId: string, text: string) => void;
  onDeleteLine: (docIndex: number, sectionId: string, lineId: string) => void;
  onRestoreLine: (docIndex: number, sectionId: string, lineId: string) => void;
  onAddLine: (docIndex: number, sectionId: string, afterId: string) => void;
  onRemoveLine: (docIndex: number, sectionId: string, lineId: string) => void;
  focusRef: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
}) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3">
        <FileText size={16} className="text-slate-600" />
        <span className="font-semibold text-slate-900">{doc.name}</span>
      </div>
      <div className="space-y-6 p-5">
        {doc.sections.map((sec, sIdx) => (
          <div key={sec.id} className={sIdx < doc.sections.length - 1 ? 'pb-4 border-b border-slate-100' : ''}>
            <div className="text-xs uppercase tracking-[0.12em] text-slate-500 font-medium mb-3">{sec.title}</div>
            <div className="space-y-1 pl-1">
              {sec.lines.map((line) => {
                const refKey = `${docIndex}-${sec.id}-${line.id}`;
                if (!(refKey in focusRef.current)) focusRef.current[refKey] = null;
                return (
                  <LineRow
                    key={line.id}
                    line={line}
                    inputRef={(el) => {
                      focusRef.current[refKey] = el;
                    }}
                    onChange={(text) => onUpdateLine(docIndex, sec.id, line.id, text)}
                    onDelete={() => onDeleteLine(docIndex, sec.id, line.id)}
                    onRestore={() => onRestoreLine(docIndex, sec.id, line.id)}
                    onEnter={() => onAddLine(docIndex, sec.id, line.id)}
                    onBackspace={() => onRemoveLine(docIndex, sec.id, line.id)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const buildDocsFromReport = (report: any, prescription: string | undefined, patientName: string): DocumentBlock[] => {
  const docs = fromInput(DEFAULT_INPUT(patientName));
  const compte = report?.compte_rendu || report || {};

  return docs.map((doc) => {
    if (doc.name === 'Compte rendu de consultation') {
      return {
        ...doc,
        sections: doc.sections.map((section) => {
          const current = section.lines[0]?.text ?? '';
          switch (section.title) {
            case 'Motif':
              return { ...section, lines: [{ id: uid(), text: compte.Motif || current, deleted: false }] };
            case 'Anamnèse':
              return { ...section, lines: [{ id: uid(), text: compte.Anamnèse || current, deleted: false }] };
            case 'Examen clinique':
              return { ...section, lines: [{ id: uid(), text: compte.Examen_clinique || current, deleted: false }] };
            case 'Diagnostic':
              return { ...section, lines: [{ id: uid(), text: compte.Diagnostic || current, deleted: false }] };
            case 'Traitement':
              return {
                ...section,
                lines: [
                  {
                    id: uid(),
                    text: Array.isArray(compte.Traitement) ? compte.Traitement.join('\n') : compte.Traitement || current,
                    deleted: false,
                  },
                ],
              };
            case 'Résumé':
              return { ...section, lines: [{ id: uid(), text: compte.Résumé || current, deleted: false }] };
            default:
              return section;
          }
        }),
      };
    }

    if (doc.name === 'Ordonnance') {
      const ord = report?.ordonnance;
      const source = prescription !== undefined && prescription !== null ? prescription : ord;

      const toText = (v: any) => {
        if (v == null) return '';
        if (typeof v === 'string') return v;
        if (Array.isArray(v)) return v.join('\n');
        if (typeof v === 'object') {
          if (typeof v.text === 'string') return v.text;
          if (typeof v.value === 'string') return v.value;
          const parts: string[] = [];
          for (const val of Object.values(v)) {
            if (typeof val === 'string') parts.push(val);
            else if (Array.isArray(val)) parts.push(val.join('\n'));
            else if (val != null) parts.push(String(val));
          }
          return parts.join('\n') || JSON.stringify(v);
        }
        return String(v);
      };

      let medicamentsRaw: any = '';
      let examensRaw: any = '';
      let recommandationsRaw: any = '';

      if (typeof source === 'string') {
        medicamentsRaw = source;
      } else if (source && typeof source === 'object') {
        medicamentsRaw =
          source.medicaments ?? source['Médicaments'] ?? source.medicaments_text ?? source['medicaments_text'] ?? source.medications ?? source.Medicaments ?? source.medicament ?? '';
        examensRaw = source.examens_complementaires ?? source['Examens complémentaires'] ?? source.examens ?? source.examen ?? '';
        recommandationsRaw = source.recommandations ?? source.recommandation ?? source['Recommandations'] ?? source.Recommendations ?? '';
      }

      const medicaments = toText(medicamentsRaw);
      const examens = toText(examensRaw);
      const recommandations = toText(recommandationsRaw);

      return {
        ...doc,
        sections: doc.sections.map((section, index) => {
          if (index === 0) return { ...section, lines: [{ id: uid(), text: medicaments || section.lines[0].text, deleted: false }] };
          if (index === 1) return { ...section, lines: [{ id: uid(), text: examens || section.lines[0].text, deleted: false }] };
          if (index === 2) return { ...section, lines: [{ id: uid(), text: recommandations || section.lines[0].text, deleted: false }] };
          return section;
        }),
      };
    }

    if (doc.name === 'Lettre de correspondance') {
      const letter = report?.lettre_adressage;
      return {
        ...doc,
        sections: doc.sections.map((section) => {
          if (section.title === 'Conclusion' && letter) {
            return { ...section, lines: [{ id: uid(), text: letter, deleted: false }] };
          }
          return section;
        }),
      };
    }

    return doc;
  });
};

export function ReviewDashboard({ patientName, onValidate, initialReport, initialPrescription, initialJobId }: ReviewDashboardProps) {
  const [docs, setDocs] = useState<DocumentBlock[]>(() => fromInput(DEFAULT_INPUT(patientName)));
  const [downloadSelected, setDownloadSelected] = useState(false);
  const [syncSelected, setSyncSelected] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const focusRef = useRef<Record<string, HTMLInputElement | null>>({});

  const focusLine = useCallback((refKey: string) => {
    setTimeout(() => focusRef.current[refKey]?.focus(), 15);
  }, []);

  const onUpdateLine = (docIndex: number, sectionId: string, lineId: string, text: string) => {
    setDocs((prev) =>
      prev.map((doc, dIdx) => {
        if (dIdx !== docIndex) return doc;
        return {
          ...doc,
          sections: doc.sections.map((section) => {
            if (section.id !== sectionId) return section;
            return {
              ...section,
              lines: section.lines.map((line) => (line.id !== lineId ? line : { ...line, text })),
            };
          }),
        };
      })
    );
  };

  const onDeleteLine = (docIndex: number, sectionId: string, lineId: string) => {
    setDocs((prev) =>
      prev.map((doc, dIdx) => {
        if (dIdx !== docIndex) return doc;
        return {
          ...doc,
          sections: doc.sections.map((section) => {
            if (section.id !== sectionId) return section;
            return {
              ...section,
              lines: section.lines.map((line) => (line.id !== lineId ? line : { ...line, deleted: true })),
            };
          }),
        };
      })
    );
  };

  const onRestoreLine = (docIndex: number, sectionId: string, lineId: string) => {
    setDocs((prev) =>
      prev.map((doc, dIdx) => {
        if (dIdx !== docIndex) return doc;
        return {
          ...doc,
          sections: doc.sections.map((section) => {
            if (section.id !== sectionId) return section;
            return {
              ...section,
              lines: section.lines.map((line) => (line.id !== lineId ? line : { ...line, deleted: false })),
            };
          }),
        };
      })
    );
    focusLine(`${docIndex}-${sectionId}-${lineId}`);
  };

  const onAddLine = (docIndex: number, sectionId: string, afterId: string) => {
    const newId = uid();
    setDocs((prev) =>
      prev.map((doc, dIdx) => {
        if (dIdx !== docIndex) return doc;
        return {
          ...doc,
          sections: doc.sections.map((section) => {
            if (section.id !== sectionId) return section;
            const index = section.lines.findIndex((line) => line.id === afterId);
            return {
              ...section,
              lines: [...section.lines.slice(0, index + 1), { id: newId, text: '', deleted: false }, ...section.lines.slice(index + 1)],
            };
          }),
        };
      })
    );
    focusLine(`${docIndex}-${sectionId}-${newId}`);
  };

  const onRemoveLine = (docIndex: number, sectionId: string, lineId: string) => {
    setDocs((prev) =>
      prev.map((doc, dIdx) => {
        if (dIdx !== docIndex) return doc;
        return {
          ...doc,
          sections: doc.sections.map((section) => {
            if (section.id !== sectionId || section.lines.length <= 1) return section;
            const index = section.lines.findIndex((line) => line.id === lineId);
            const previousLine = section.lines[index - 1];
            if (previousLine) {
              focusLine(`${docIndex}-${sectionId}-${previousLine.id}`);
            }
            return {
              ...section,
              lines: section.lines.filter((line) => line.id !== lineId),
            };
          }),
        };
      })
    );
  };

  const handleValidate = async () => {
    setIsValidating(true);

    try {
      if (syncSelected) {
        if (!initialJobId) throw new Error('Aucun identifiant de consultation disponible pour la synchronisation DPI.');
        await api.syncDpi(initialJobId);
      }

      if (downloadSelected) {
        if (!initialJobId) throw new Error('Aucun identifiant de consultation disponible pour le téléchargement.');
        const types: Array<'compte_rendu' | 'ordonnance'> = ['compte_rendu', 'ordonnance'];
        try {
          // fetch both documents
          const results = await Promise.all(types.map((t) => api.generateDocument(initialJobId!, t)));

          // create a zip containing both files to avoid browser blocking of multiple downloads
          const zip = new JSZip();
          for (const r of results) {
            try {
              const filename = r.filename || 'document.docx';
              const ab = await r.blob.arrayBuffer();
              zip.file(filename, ab);
            } catch (e) {
              console.error('Failed adding file to zip', e);
            }
          }

          const zipBlob = await zip.generateAsync({ type: 'blob' });
          const url = window.URL.createObjectURL(zipBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = initialJobId ? `documents_${initialJobId}.zip` : 'documents.zip';
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(url);
        } catch (e) {
          console.error('Failed to create/download zip', e);
        }
      }

      onValidate();
    } catch (err: any) {
      console.error('Validation error', err);
      alert(err?.message || 'Erreur lors de la validation.');
    } finally {
      setIsValidating(false);
    }
  };

  const params = useParams();

  useEffect(() => {
    if (initialReport) {
      setDocs(buildDocsFromReport(initialReport, initialPrescription, patientName));
    }
  }, [initialReport, initialPrescription, patientName]);

  useEffect(() => {
    const id = params.jobId || initialJobId;
    if (!initialReport && id) {
      let cancelled = false;
      (async () => {
        try {
          const result = await api.getResult(id as string);
          if (cancelled) return;
          setDocs(buildDocsFromReport(result, initialPrescription, patientName));
        } catch (err) {
          console.error('Failed to fetch job result for ReviewDashboard', err);
        }
      })();
      return () => {
        cancelled = true;
      };
    }
  }, [params.jobId, initialJobId, initialReport, initialPrescription, patientName]);

  return (
    <div className="relative h-full flex flex-col" style={{ backgroundColor: 'var(--color-accent)' }}>
      {isValidating && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="rounded-2xl bg-white p-8 shadow-xl flex flex-col items-center gap-4">
            <Loader2 size={36} className="animate-spin text-slate-900" />
            <div className="text-lg font-semibold">Validation en cours...</div>
            <p className="text-sm text-slate-600 text-center">Veuillez patienter pendant que le document est sécurisé et synchronisé.</p>
          </div>
        </div>
      )}

      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-0">
          <div>
            <h1 className="text-2xl font-medium mb-2" style={{ color: 'var(--brand-foreground)' }}>
              Revue et validation
            </h1>
            <p className="text-sm text-gray-600">Consultation de {patientName}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 justify-start md:justify-end">
            <button
              type="button"
              onClick={() => setDownloadSelected((value) => !value)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                downloadSelected ? 'bg-[#1d2e6b] text-white border-[#1d2e6b]' : 'bg-white text-slate-700 hover:bg-[#f3f4f6]'
              }`}
            >
              <Download size={16} className={downloadSelected ? 'text-white' : ''} />
              Télécharger
            </button>
            <button
              type="button"
              onClick={() => setSyncSelected((value) => !value)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                syncSelected ? 'bg-[#1d2e6b] text-white border-[#1d2e6b]' : 'bg-white text-slate-700 hover:bg-[#f3f4f6]'
              }`}
            >
              <RefreshCcw size={16} className={syncSelected ? 'text-white' : ''} />
              Synchroniser avec DPI
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-8 py-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {docs.map((doc, index) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              docIndex={index}
              focusRef={focusRef}
              onUpdateLine={onUpdateLine}
              onDeleteLine={onDeleteLine}
              onRestoreLine={onRestoreLine}
              onAddLine={onAddLine}
              onRemoveLine={onRemoveLine}
            />
          ))}
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-8 py-6">
        <div className="max-w-5xl mx-auto flex justify-end">
          <button
            onClick={handleValidate}
            disabled={isValidating}
            className={`px-10 py-4 text-white font-semibold rounded transition-all duration-300 hover:opacity-95 hover:scale-[1.02] flex items-center gap-3 ${
              isValidating ? 'opacity-60 pointer-events-none' : ''
            }`}
            style={{
              backgroundColor: 'var(--color-destructive)',
              borderRadius: '10px',
              boxShadow: '0 12px 28px rgba(220, 38, 38, 0.35)',
            }}
          >
            <CheckCircle2 size={22} color="#ffffff" />
            SIGNER ET VALIDER LE DOCUMENT
          </button>
        </div>
      </div>
    </div>
  );
}

