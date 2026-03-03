import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Reservations from './pages/Reservations';
import Appointments from './pages/Appointments';
import BookAppointment from './pages/BookAppointment';
import Reports from './pages/Reports';
import Installments from './pages/Installments';
import Doctors from './pages/admin/Doctors';
import Clinics from './pages/admin/Clinics';
import Services from './pages/admin/Services';
import Revenue from './pages/admin/Revenue';
import Settings from './pages/admin/Settings';
import ExternalParties from './pages/admin/ExternalParties';
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import UsersPage from './pages/admin/Users';
import UserManual from './pages/UserManual';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

const PrivateRoute = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};


function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/" element={<Navigate to="/dashboard" />} />

            <Route path="/dashboard" element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }>
              <Route index element={<ReceptionistDashboard />} />

              <Route path="book-appointment" element={
                <PrivateRoute roles={['RECEPTIONIST', 'ADMINISTRATOR']}>
                  <BookAppointment />
                </PrivateRoute>
              } />

              <Route path="appointments" element={
                <PrivateRoute roles={['ACCOUNTANT', 'ADMINISTRATOR', 'DOCTOR', 'MANAGER', 'REVIEWER']}>
                  <Appointments />
                </PrivateRoute>
              } />

              <Route path="reservations" element={
                <PrivateRoute roles={['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']}>
                  <Reservations />
                </PrivateRoute>
              } />
              <Route path="installments" element={
                <PrivateRoute roles={['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']}>
                  <Installments />
                </PrivateRoute>
              } />
              <Route path="reports" element={
                <PrivateRoute roles={['ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']}>
                  <Reports />
                </PrivateRoute>
              } />
              <Route path="users" element={
                <PrivateRoute roles={['ADMINISTRATOR', 'MANAGER', 'REVIEWER']}>
                  <UsersPage />
                </PrivateRoute>
              } />
              <Route path="manual" element={
                <PrivateRoute roles={['ALL', 'RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'DOCTOR', 'MANAGER', 'REVIEWER']}>
                  <UserManual />
                </PrivateRoute>
              } />

              {/* Admin Routes */}
              <Route path="doctors" element={
                <PrivateRoute roles={['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']}>
                  <Doctors />
                </PrivateRoute>
              } />
              <Route path="clinics" element={
                <PrivateRoute roles={['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']}>
                  <Clinics />
                </PrivateRoute>
              } />
              <Route path="services" element={
                <PrivateRoute roles={['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']}>
                  <Services />
                </PrivateRoute>
              } />
              <Route path="revenue" element={
                <PrivateRoute roles={['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']}>
                  <Revenue />
                </PrivateRoute>
              } />
              <Route path="settings" element={
                <PrivateRoute roles={['ADMINISTRATOR']}>
                  <Settings />
                </PrivateRoute>
              } />
              <Route path="external-parties" element={
                <PrivateRoute roles={['ADMINISTRATOR', 'ACCOUNTANT', 'REVIEWER', 'MANAGER']}>
                  <ExternalParties />
                </PrivateRoute>
              } />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
