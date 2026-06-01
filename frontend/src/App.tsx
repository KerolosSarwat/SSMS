import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Reservations from './pages/Reservations';
import Appointments from './pages/Appointments';
import BookAppointment from './pages/BookAppointment';
import Reports from './pages/Reports';
import { Loader2 } from 'lucide-react';
import Installments from './pages/Installments';
import Doctors from './pages/admin/Doctors';
import Clinics from './pages/admin/Clinics';
import Services from './pages/admin/Services';
import Revenue from './pages/admin/Revenue';
import Settings from './pages/admin/Settings';
import ExternalParties from './pages/admin/ExternalParties';
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import UserManual from './pages/UserManual';
import AuditLogs from './pages/AuditLogs';

// HMS Pages
import HmsAdmission from './pages/hms/HmsAdmission';
import HmsBedMap from './pages/hms/HmsBedMap';
import HmsReports from './pages/hms/HmsReports';
import HmsDoctorRevenueReport from './pages/hms/HmsDoctorRevenueReport';
import HmsSurgeryPackages from './pages/hms/HmsSurgeryPackages';
import HmsSurgeryRoles from './pages/hms/HmsSurgeryRoles';
import HmsServices from './pages/hms/HmsServices';
import HmsRooms from './pages/hms/HmsRooms';
import HmsShiftManager from './pages/hms/HmsShiftManager';
import HmsAdmissionsList from './pages/hms/HmsAdmissionsList';
import HmsAdmissionDetails from './pages/hms/HmsAdmissionDetails';
import HmsQuickPayment from './pages/hms/HmsQuickPayment';

// Lazy loaded components
const HmsInventory = lazy(() => import('./pages/hms/HmsInventory'));
const HmsSurgeryFinancials = lazy(() => import('./pages/hms/HmsSurgeryFinancials'));
const Users = lazy(() => import('./pages/admin/Users'));

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

const queryClient = new QueryClient();

const PrivateRoute = ({ children, roles, component }: { children: React.ReactNode; roles?: string[]; component?: string }) => {
  const { user, isLoading, hasPermission } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Permission-based check (preferred)
  if (component && !hasPermission(component, 'canView')) {
    return <Navigate to="/dashboard" />;
  }

  // Legacy role-based check
  if (roles && !roles.includes('ALL') && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};


function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" richColors closeButton />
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
                <PrivateRoute component="BOOK_APPOINTMENT">
                  <BookAppointment />
                </PrivateRoute>
              } />

              <Route path="appointments" element={
                <PrivateRoute component="APPOINTMENTS">
                  <Appointments />
                </PrivateRoute>
              } />

              <Route path="reservations" element={
                <PrivateRoute component="RESERVATIONS">
                  <Reservations />
                </PrivateRoute>
              } />
              <Route path="installments" element={
                <PrivateRoute component="INSTALLMENTS">
                  <Installments />
                </PrivateRoute>
              } />
              <Route path="reports" element={
                <PrivateRoute component="REPORTS">
                  <Reports />
                </PrivateRoute>
              } />
              <Route path="users" element={
                <PrivateRoute component="USERS">
                  <Suspense fallback={<div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin" /></div>}>
                    <Users />
                  </Suspense>
                </PrivateRoute>
              } />
              <Route path="audit-logs" element={
                <PrivateRoute component="AUDIT_LOGS">
                  <AuditLogs />
                </PrivateRoute>
              } />
              <Route path="manual" element={
                <PrivateRoute roles={['ALL', 'RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'DOCTOR', 'MANAGER', 'REVIEWER']}>
                  <UserManual />
                </PrivateRoute>
              } />

              {/* HMS Routes */}
              <Route path="hms">
                <Route path="admission" element={
                  <PrivateRoute component="HMS_ADMISSION">
                    <HmsAdmission />
                  </PrivateRoute>
                } />
                <Route path="admission/:id" element={
                  <PrivateRoute component="HMS_ADMISSION">
                    <HmsAdmissionDetails />
                  </PrivateRoute>
                } />
                <Route path="bed-map" element={
                  <PrivateRoute component="HMS_BED_MAP">
                    <HmsBedMap />
                  </PrivateRoute>
                } />
                <Route path="reports" element={
                  <PrivateRoute component="HMS_REPORTS">
                    <HmsReports />
                  </PrivateRoute>
                } />
                <Route path="quick-payment" element={
                  <PrivateRoute component="HMS_QUICK_PAYMENT">
                    <HmsQuickPayment />
                  </PrivateRoute>
                } />
                <Route path="shifts" element={
                  <PrivateRoute component="HMS_SHIFTS">
                    <HmsShiftManager />
                  </PrivateRoute>
                } />
                <Route path="doctor-revenue-report" element={
                  <PrivateRoute component="HMS_DOCTOR_REVENUE_REPORT">
                    <HmsDoctorRevenueReport />
                  </PrivateRoute>
                } />
                <Route path="surgery-packages" element={
                  <PrivateRoute component="HMS_SURGERY_PACKAGES">
                    <HmsSurgeryPackages />
                  </PrivateRoute>
                } />
                <Route path="surgery-roles" element={
                  <PrivateRoute component="HMS_SURGERY_ROLES">
                    <HmsSurgeryRoles />
                  </PrivateRoute>
                } />
                <Route path="services" element={
                  <PrivateRoute component="HMS_SERVICES">
                    <HmsServices />
                  </PrivateRoute>
                } />
                <Route path="admissions-history" element={
                <PrivateRoute component="HMS_ADMISSIONS_HISTORY">
                  <HmsAdmissionsList />
                </PrivateRoute>
              } />
              <Route path="rooms" element={
                  <PrivateRoute component="HMS_ROOMS">
                    <HmsRooms />
                  </PrivateRoute>
                } />
                <Route path="inventory" element={
                  <PrivateRoute roles={['ADMINISTRATOR', 'MANAGER', 'ACCOUNTANT']} component="HMS_INVENTORY">
                    <Suspense fallback={<div className="flex items-center justify-center p-12"><Loader2 className="animate-spin" /></div>}>
                      <HmsInventory />
                    </Suspense>
                  </PrivateRoute>
                } />
                <Route path="surgery-financials" element={
                  <PrivateRoute roles={['ADMINISTRATOR', 'ACCOUNTANT']} component="SURGERY_FINANCIALS">
                    <Suspense fallback={<div className="flex items-center justify-center p-12"><Loader2 className="animate-spin" /></div>}>
                      <HmsSurgeryFinancials />
                    </Suspense>
                  </PrivateRoute>
                } />
              </Route>

              {/* Admin Routes */}
              <Route path="doctors" element={
                <PrivateRoute component="DOCTORS">
                  <Doctors />
                </PrivateRoute>
              } />
              <Route path="clinics" element={
                <PrivateRoute component="CLINICS">
                  <Clinics />
                </PrivateRoute>
              } />
              <Route path="services" element={
                <PrivateRoute component="SERVICES">
                  <Services />
                </PrivateRoute>
              } />
              <Route path="revenue" element={
                <PrivateRoute component="REVENUE">
                  <Revenue />
                </PrivateRoute>
              } />
              <Route path="settings" element={
                <PrivateRoute component="SETTINGS">
                  <Settings />
                </PrivateRoute>
              } />
              <Route path="external-parties" element={
                <PrivateRoute component="EXTERNAL_PARTIES">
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
