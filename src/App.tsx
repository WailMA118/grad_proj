import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { api } from './services/api/client';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/auth/LoginPage';
import { HomePage } from './pages/public/HomePage';
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { PatientAppointments } from './pages/patient/PatientAppointments';
import { PatientBookAppointment } from './pages/patient/PatientBookAppointment';
import { PatientDocuments } from './pages/patient/PatientDocuments';
import { PatientNotifications } from './pages/patient/PatientNotifications';
import { PatientResults } from './pages/patient/PatientResults';
import { PatientProfile } from './pages/patient/PatientProfile';
import { SecretaryDashboard } from './pages/secretary/SecretaryDashboard';
import { SecretaryPatients } from './pages/secretary/SecretaryPatients';
import { SecretaryNewPatient } from './pages/secretary/SecretaryNewPatient';
import { SecretaryAppointments } from './pages/secretary/SecretaryAppointments';
import { SecretaryTestResults } from './pages/secretary/SecretaryTestResults';
import { SecretaryDocuments } from './pages/secretary/SecretaryDocuments';
import { SecretaryProfile } from './pages/secretary/SecretaryProfile';
import { DoctorDashboard } from './pages/doctor/DoctorDashboard';
import { DoctorPatients } from './pages/doctor/DoctorPatients';
import { DoctorPatientRecord } from './pages/doctor/DoctorPatientRecord';
import { DoctorAppointments } from './pages/doctor/DoctorAppointments';
import { DoctorTests } from './pages/doctor/DoctorTests';
import { DoctorPredictions } from './pages/doctor/DoctorPredictions';
import { DoctorProfile } from './pages/doctor/DoctorProfile';

function RequireAuth({ allowedRoles }: { allowedRoles: ('patient' | 'secretary' | 'doctor')[] }) {
  const { isAuthenticated, isLoading, hasRole } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (!hasRole(allowedRoles)) {
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
}

function RequireGuest() {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }
  
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return <Outlet />;
}

function PatientLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function SecretaryLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function DoctorLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function PublicLayout() {
  return <Outlet />;
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();
  
  const { data: patients } = useQuery({
    queryKey: ['patients'],
    queryFn: () => api.patients.list(),
    enabled: isAuthenticated && (user?.role === 'secretary' || user?.role === 'doctor'),
    staleTime: 1000 * 60 * 10,
  });
  
  const patientList = patients?.data?.data || [];

  return (
    <Routes>
      <Route element={<RequireGuest />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      
      <Route path="/" element={<Outlet />} />
      
      <Route element={<RequireAuth allowedRoles={['patient']} />}>
        <Route element={<Layout />}>
          <Route path="patient/dashboard" element={<PatientDashboard />} />
          <Route path="patient/appointments" element={<PatientAppointments />} />
          <Route path="patient/appointments/book" element={<PatientBookAppointment />} />
          <Route path="patient/documents" element={<PatientDocuments />} />
          <Route path="patient/notifications" element={<PatientNotifications />} />
          <Route path="patient/results" element={<PatientResults />} />
          <Route path="patient/profile" element={<PatientProfile />} />
        </Route>
      </Route>
      
      <Route element={<RequireAuth allowedRoles={['secretary']} />}>
        <Route element={<Layout />}>
          <Route path="secretary/dashboard" element={<SecretaryDashboard />} />
          <Route path="secretary/patients" element={<SecretaryPatients patients={patientList} />} />
          <Route path="secretary/patients/new" element={<SecretaryNewPatient />} />
          <Route path="secretary/patients/:id" element={<SecretaryPatients patients={patientList} />} />
          <Route path="secretary/appointments" element={<SecretaryAppointments />} />
          <Route path="secretary/test-results" element={<SecretaryTestResults />} />
          <Route path="secretary/documents" element={<SecretaryDocuments />} />
          <Route path="secretary/profile" element={<SecretaryProfile />} />
        </Route>
      </Route>
      
      <Route element={<RequireAuth allowedRoles={['doctor']} />}>
        <Route element={<Layout />}>
          <Route path="doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="doctor/patients" element={<DoctorPatients patients={patientList} />} />
          <Route path="doctor/patients/:id" element={<DoctorPatientRecord />} />
          <Route path="doctor/appointments" element={<DoctorAppointments />} />
          <Route path="doctor/tests" element={<DoctorTests />} />
          <Route path="doctor/predictions" element={<DoctorPredictions />} />
          <Route path="doctor/profile" element={<DoctorProfile />} />
        </Route>
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;