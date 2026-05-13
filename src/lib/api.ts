const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const AUTH_REFRESH_PATH = import.meta.env.VITE_AUTH_REFRESH_PATH || '/api/auth/refresh';

// Demo mode simulation settings
const DEMO_PROCESSING_MS = Number(import.meta.env.VITE_DEMO_PROCESSING_MS) || 3000;
const isDemoMode = () => {
  try { return localStorage.getItem('demo_mode') === '1'; } catch { return false; }
};

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_BASE}${AUTH_REFRESH_PATH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data.access_token) {
      try {
        localStorage.setItem('access_token', data.access_token);
        if (data.refresh_token) localStorage.setItem('refresh_token', data.refresh_token);
      } catch (e) {}
      return true;
    }
    return false;
  } catch (err) {
    console.error('refreshAccessToken error', err);
    return false;
  }
}

async function fetchWithAuth(path: string, options: RequestInit = {}, allowRefresh = true) {
  const headers = new Headers(options.headers as HeadersInit || {});
  const token = localStorage.getItem('access_token');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401 && allowRefresh) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const newToken = localStorage.getItem('access_token');
      if (newToken) headers.set('Authorization', `Bearer ${newToken}`);
      res = await fetch(`${API_BASE}${path}`, { ...options, headers });
      return res;
    }
    // refresh failed -> clear tokens
    try { localStorage.removeItem('access_token'); localStorage.removeItem('refresh_token'); } catch (e) {}
  }

  return res;
}

export async function login(email: string, password: string) {
  // Demo shortcut
  if (isDemoMode() || email === '__demo') {
    const data = { access_token: 'demo-token', refresh_token: 'demo-refresh', user_id: 'demo-1', email: 'demo@medsyn.local' } as any;
    try {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      localStorage.setItem('user_email', data.email);
    } catch {}
    return data;
  }

  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    // Clear and predictable handling for 401 (invalid credentials)
    if (res.status === 401) {
      try {
        const json = await res.json();
        const serverMsg = json && typeof json === 'object' ? (json.message || json.error || json.detail) : null;
        throw new Error(serverMsg || 'Identifiants incorrects. Vérifiez votre e-mail et mot de passe.');
      } catch (e) {
        // If parsing fails, still return a friendly message
        throw new Error('Identifiants incorrects. Vérifiez votre e-mail et mot de passe.');
      }
    }

    // For other statuses, prefer any structured server message, then text, then a generic error
    try {
      const json = await res.json();
      const msg = json && typeof json === 'object' ? (json.message || json.error || json.detail) : null;
      if (msg) throw new Error(msg);
    } catch (e) {
      // ignore JSON parse errors and continue to text
    }

    try {
      const text = await res.text();
      throw new Error(text || `Erreur de connexion (${res.status})`);
    } catch (e) {
      throw new Error(`Erreur de connexion (${res.status})`);
    }
  }

  const data = await res.json();
  // store tokens
  try {
    localStorage.setItem('access_token', data.access_token);
    if (data.refresh_token) localStorage.setItem('refresh_token', data.refresh_token);
    if (data.user_id) localStorage.setItem('user_id', data.user_id);
    if (data.email) localStorage.setItem('user_email', data.email);
  } catch (e) {
    // ignore storage errors
  }

  return data;
}

export async function logout() {
  try {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_email');
  } catch (e) {
    // ignore
  }
}

export async function processConsultation(file: File) {
  // Demo mode: simulate job creation
  if (isDemoMode()) {
    const jobId = `demo-${Date.now()}`;
    try { localStorage.setItem(`demo_job_${jobId}`, String(Date.now())); } catch {}
    return { job_id: jobId } as any;
  }

  const fd = new FormData();
  fd.append('file', file);

  const res = await fetchWithAuth('/api/process-consultation', {
    method: 'POST',
    body: fd,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Upload failed: ${res.status}`);
  }

  return res.json();
}

export async function getStatus(jobId: string) {
  if (isDemoMode()) {
    try {
      const started = Number(localStorage.getItem(`demo_job_${jobId}`) || String(Date.now()));
      const elapsed = Date.now() - started;
      if (elapsed < DEMO_PROCESSING_MS) return { status: 'processing' } as any;
      return { status: 'completed' } as any;
    } catch (e) {
      return { status: 'completed' } as any;
    }
  }

  const res = await fetchWithAuth(`/api/status/${jobId}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Status check failed: ${res.status}`);
  }
  return res.json();
}

const API_SYNC_DPI_PATH = import.meta.env.VITE_API_SYNC_DPI_PATH || '/api/dpi/sync';

export async function getResult(jobId: string) {
  if (isDemoMode()) {
    return {
      compte_rendu: {
        Motif: 'Mal de gorge et toux.',
        Anamnèse: 'Depuis hier.',
        Examen_clinique: 'Non effectué / Non mentionné.',
        Diagnostic: 'Petite irritation.',
        Traitement: ['Sirop Hélicidine (3 fois par jour).'],
        Résumé: "Mal de gorge et toux depuis hier. Diagnostic : petite irritation. Prescription d'Hélicidine et de repos vocal.",
      },
      ordonnance: {
        medicaments: 'Sirop Hélicidine, 3 fois par jour.',
        examens_complementaires: 'Aucun.',
        recommandations: 'Reposer la voix.',
      },
      lettre_adressage: "Pas d'alerte particulière",
    } as any;
  }

  const res = await fetchWithAuth(`/api/result/${jobId}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Get result failed: ${res.status}`);
  }
  return res.json();
}

export async function getProfile() {
  if (isDemoMode()) {
    return { full_name: localStorage.getItem('user_fullname') || 'Dr Demo (DEMO)', email: localStorage.getItem('user_email') || 'demo@medsyn.local' } as any;
  }

  const res = await fetchWithAuth('/api/auth/me');
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Get profile failed: ${res.status}`);
  }
  return res.json();
}

export async function syncDpi(jobId: string) {
  if (isDemoMode()) {
    return { status: 'ok' } as any;
  }

  const res = await fetchWithAuth(API_SYNC_DPI_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ job_id: jobId }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `DPI synchronization failed: ${res.status}`);
  }

  return res.json();
}

export async function generateDocument(jobId: string, documentType: 'compte_rendu' | 'ordonnance') {
  if (isDemoMode()) {
    // Try to fetch a static file from /docs/<name> with preferred extensions (.pdf then .docx).
    const baseName = documentType === 'compte_rendu' ? 'compte_rendu' : 'ordonnance';
    const tryExts = ['pdf', 'docx'];
    for (const ext of tryExts) {
      const staticPath = `/docs/${baseName}.${ext}`;
      try {
        const res = await fetch(staticPath);
        if (!res.ok) continue;

        const ct = (res.headers.get('content-type') || '').toLowerCase();
        // If the server returned HTML (SPA index.html), ignore and try next
        if (ct.includes('text/html')) {
          continue;
        }

        const blob = await res.blob();
        const ab = await blob.arrayBuffer();
        const view = new Uint8Array(ab);

        // Validate binary signature: PDF -> %PDF, DOCX (zip) -> PK
        const isPdf = ext === 'pdf' && view.length >= 4 && view[0] === 0x25 && view[1] === 0x50 && view[2] === 0x44 && view[3] === 0x46;
        const isDocx = ext === 'docx' && view.length >= 2 && view[0] === 0x50 && view[1] === 0x4b;

        if ((ext === 'pdf' && !isPdf) || (ext === 'docx' && !isDocx)) {
          // invalid binary for this extension, try next
          continue;
        }

        // Recreate blob with correct MIME type to ensure proper download behavior
        const mime = ext === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        const finalBlob = new Blob([ab], { type: mime });
        return { blob: finalBlob, filename: `${baseName}.${ext}` } as any;
      } catch (e) {
        // ignore and try next
      }
    }

    const content = `Demo ${documentType} for ${jobId}`;
    const blob = new Blob([content], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const fallbackName = documentType === 'compte_rendu' ? 'compte_rendu_demo.docx' : 'ordonnance_demo.docx';
    return { blob, filename: fallbackName } as any;
  }

  const res = await fetchWithAuth('/api/documents/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ job_id: jobId, document_type: documentType }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Generate document failed: ${res.status}`);
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  let filename = 'document.docx';
  const match = /filename="?([^";]+)"?/.exec(disposition);
  if (match) filename = match[1];

  return { blob, filename };
}

export default {
  login,
  logout,
  processConsultation,
  getStatus,
  getResult,
  syncDpi,
  generateDocument,
  getProfile,
};
