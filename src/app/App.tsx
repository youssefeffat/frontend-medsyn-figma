import { useState, useEffect } from 'react';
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
  const [currentView, setCurrentView] = useState<ViewType>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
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
      // ignore (SSR or no localStorage)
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

  const handleLogin = (name: string) => {
    setDoctorName(name);
    setIsAuthenticated(true);
    setCurrentView('home');
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setCurrentPatientName(patientNames[patientId] || 'Patient inconnu');
    setCurrentView('patient-detail');
  };

  const handleStartConsultation = () => {
    setCurrentView('consultation-prep');
  };

  const handleStartRecording = () => {
    setCurrentView('active-listening');
  };

  const handleStopRecording = () => {
    setCurrentView('backend-processing');
    setTimeout(() => {
      setCurrentView('review-dashboard');
    }, 3000);
  };

  const handleValidate = () => {
    setCurrentView('success-transition');
  };

  const handleReturnToPatients = () => {
    setCurrentView('patients');
    setSelectedPatientId(null);
    setCurrentPatientName('');
  };

  const handleStartFromHome = (patientName: string) => {
    setCurrentPatientName(patientName);
    setCurrentView('active-listening');
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} isDark={isDark} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="h-screen flex">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'patients') {
            handleReturnToPatients();
          } else if (view === 'home') {
            setCurrentView('home');
            setSelectedPatientId(null);
            setCurrentPatientName('');
          }
        }}
        doctorName={doctorName}
        isDark={isDark}
        onThemeToggle={toggleTheme}
      />

      <div className="flex-1 overflow-hidden">
        {currentView === 'home' && (
          <HomeDashboard onStartRecording={handleStartFromHome} />
        )}

        {currentView === 'patients' && (
          <PatientsList onSelectPatient={handleSelectPatient} />
        )}

        {currentView === 'patient-detail' && selectedPatientId && (
          <PatientDetail
            patientId={selectedPatientId}
            onBack={handleReturnToPatients}
            onStartConsultation={handleStartConsultation}
          />
        )}

        {currentView === 'consultation-prep' && (
          <ConsultationPrep
            patientName={currentPatientName}
            onStart={handleStartRecording}
          />
        )}

        {currentView === 'active-listening' && (
          <ActiveListening
            patientName={currentPatientName}
            onStop={handleStopRecording}
          />
        )}

        {currentView === 'backend-processing' && <BackendProcessing />}

        {currentView === 'review-dashboard' && (
          <ReviewDashboard
            patientName={currentPatientName}
            onValidate={handleValidate}
          />
        )}

        {currentView === 'success-transition' && (
          <SuccessTransition onReturnToPatients={handleReturnToPatients} />
        )}
      </div>
    </div>
  );
}
