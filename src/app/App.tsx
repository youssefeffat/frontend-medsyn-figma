import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Login } from './components/Login';
import { HomeDashboard } from './components/HomeDashboard';
import { PatientsList } from './components/PatientsList';
import { PatientDetail } from './components/PatientDetail';
import { ConsultationPrep } from './components/ConsultationPrep';
import { ActiveListening } from './components/ActiveListening';
import { BackendProcessing } from './components/BackendProcessing';
import { ReviewDashboard } from './components/ReviewDashboard';
import { SuccessTransition } from './components/SuccessTransition';
import { SyncErrorPage } from './components/SyncErrorPage';
import { useAuth } from '../context/AuthContext';
import * as api from '../lib/api';
import RequireAuth from './RequireAuth';

const POLL_INTERVAL_MS = Number(import.meta.env.VITE_POLL_INTERVAL_MS) || 2000;
const RECORDING_EXT = import.meta.env.VITE_RECORDING_EXT || 'webm';
const RECORDING_MIME = import.meta.env.VITE_RECORDING_MIME_TYPE || 'audio/webm';

type ViewType =
  | 'login'
  | 'home'
  | 'patients'
  | 'patient-detail'
  | 'consultation-prep'
  | 'active-listening'
  | 'backend-processing'
  | 'review-dashboard'
  | 'success-transition';

export default function App() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [doctorName, setDoctorName] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [currentPatientName, setCurrentPatientName] = useState('');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('theme');
      return stored ? stored === 'dark' : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isDark) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  const patientNames: Record<string, string> = {
    '1': 'Abdoullah Ichou',
    '2': 'Jean Martin',
    '3': 'Sophie Laurent',
    '4': 'Pierre Bernard',
    '5': 'Isabelle Petit',
    '6': 'Luc Moreau',
  };

  const [jobResult, setJobResult] = useState<any | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);

  const getViewFromPath = (p: string): ViewType => {
    if (p === '/' || p === '') return 'home';
    if (p.startsWith('/patients')) return 'patients';
    if (p.startsWith('/patient/')) return 'patient-detail';
    if (p.startsWith('/consultation/prep')) return 'consultation-prep';
    if (p.startsWith('/consultation/record')) return 'active-listening';
    if (p.startsWith('/consultation/processing')) return 'backend-processing';
    if (p.startsWith('/consultation/review')) return 'review-dashboard';
    if (p.startsWith('/consultation/success')) return 'success-transition';
    return 'home';
  };

  const currentView = getViewFromPath(location.pathname);

  const handleLogin = (name: string) => {
    setDoctorName(name);
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setCurrentPatientName(patientNames[patientId] || 'Patient inconnu');
    navigate(`/patient/${patientId}`);
  };

  const handleStartConsultation = () => {
    navigate('/consultation/prep');
  };

  const handleStartRecording = () => {
    navigate('/consultation/record');
  };

  const handleStopRecording = async (audioBlob: Blob) => {
    navigate('/consultation/processing');
    try {
      const file = new File([audioBlob], `consult-${Date.now()}.${RECORDING_EXT}`, { type: audioBlob.type || RECORDING_MIME });
      const upload = await api.processConsultation(file);
      const returnedJobId = upload.job_id || upload.jobId || upload.job || upload.id;
      setJobId(returnedJobId || null);
      if (!returnedJobId) throw new Error('No job_id returned from server');

      // Poll status
      let statusRes: any = { status: 'processing' };
      while (statusRes.status === 'processing') {
        await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
        statusRes = await api.getStatus(returnedJobId);
      }

      if (statusRes.status === 'completed') {
        const result = await api.getResult(returnedJobId);
        setJobResult(result);
        navigate(`/consultation/review/${returnedJobId}`);
      } else {
        alert('Processing failed: ' + (statusRes.error || JSON.stringify(statusRes)));
        navigate('/consultation/record');
      }
    } catch (err: any) {
      console.error(err);
      alert('Error uploading or processing audio: ' + (err?.message || err));
      navigate('/consultation/record');
    }
  };

  const handleValidate = () => {
    navigate('/consultation/success');
  };

  const handleReturnToPatients = () => {
    setSelectedPatientId(null);
    setCurrentPatientName('');
    navigate('/patients');
  };

  const handleStartFromHome = (patientName: string) => {
    setCurrentPatientName(patientName);
    navigate('/consultation/record');
  };

  // Wrapper to render PatientDetail using route param
  function PatientDetailWrapper() {
    const { id } = useParams();
    useEffect(() => {
      if (id) {
        setSelectedPatientId(id);
        setCurrentPatientName(patientNames[id] || 'Patient inconnu');
      }
    }, [id]);

    if (!id) return <Navigate to="/patients" replace />;
    return (
      <PatientDetail
        patientId={id}
        onBack={handleReturnToPatients}
        onStartConsultation={handleStartConsultation}
      />
    );
  }

  const { logout, userFullName } = useAuth();

  return (
    <div className="h-screen flex">
      {isAuthenticated && (
          <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          currentView={currentView}
          onNavigate={(view) => {
            if (view === 'patients') {
              handleReturnToPatients();
            } else if (view === 'home') {
              navigate('/');
              setSelectedPatientId(null);
              setCurrentPatientName('');
            }
          }}
          doctorName={userFullName || doctorName}
          onLogout={() => {
            logout();
            navigate('/login');
          }}
        />
      )}

      <div className="flex-1 overflow-hidden">
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} isDark={isDark} onToggleTheme={toggleTheme} />} />

          <Route element={<RequireAuth />}>
            <Route index path="/" element={<HomeDashboard onStartRecording={handleStartFromHome} />} />
            <Route path="/patients" element={<PatientsList onSelectPatient={handleSelectPatient} />} />
            <Route path="/patient/:id" element={<PatientDetailWrapper />} />
            <Route path="/consultation/prep" element={<ConsultationPrep patientName={currentPatientName} onStart={handleStartRecording} />} />
            <Route path="/consultation/record" element={<ActiveListening patientName={currentPatientName} onStop={handleStopRecording} />} />
            <Route path="/consultation/processing" element={<BackendProcessing />} />
            <Route path="/consultation/review/:jobId" element={
              <ReviewDashboard
                patientName={currentPatientName}
                onValidate={handleValidate}
                initialReport={jobResult?.compte_rendu ? jobResult : undefined}
                initialPrescription={jobResult?.ordonnance}
                initialJobId={jobId || undefined}
              />
            } />
            <Route path="/consultation/sync-error/:jobId" element={<SyncErrorPage />} />
            <Route path="/consultation/success" element={<SuccessTransition onReturnToPatients={handleReturnToPatients} />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
