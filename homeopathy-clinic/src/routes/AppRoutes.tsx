import { Routes, Route } from 'react-router-dom';
import Layout from '../components/common/Layout';
import HomePage from '../pages/HomePage';
import PatientRegistrationPage from '../pages/PatientRegistrationPage';
import AppointmentBookingPage from '../pages/AppointmentBookingPage';
import AppointmentSummaryPage from '../pages/AppointmentSummaryPage';
import PatientAppointmentHistoryPage from '../pages/PatientAppointmentHistoryPage';
import PatientsPage from '../pages/PatientsPage';
import PatientDetailPage from '../pages/PatientDetailPage';
import PatientHistoryPage from '../pages/PatientHistoryPage';

const AppRoutes = () => {
  console.log('AppRoutes rendering');
  
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<PatientRegistrationPage />} />
        <Route path="/appointment" element={<AppointmentBookingPage />} />
        <Route path="/appointments" element={<AppointmentSummaryPage />} />
        <Route path="/patients" element={<PatientsPage />} />
        <Route path="/patients/:id" element={<PatientDetailPage />} />
        <Route path="/patients/:id/history" element={<PatientAppointmentHistoryPage />} />
        <Route path="/patient-history" element={<PatientHistoryPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
};

export default AppRoutes;
