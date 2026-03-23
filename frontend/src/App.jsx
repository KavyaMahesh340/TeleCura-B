import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortalAuthProvider, usePortalAuth } from './context/PortalAuthContext';
import { ThemeProvider } from './context/ThemeContext';
import './index.css';

// Layout
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';

// Patient Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Hospitals from './pages/Hospitals';
import Doctors from './pages/Doctors';
import DoctorDetail from './pages/DoctorDetail';
import Appointments from './pages/Appointments';
import BookAppointment from './pages/BookAppointment';
import Diagnostics from './pages/Diagnostics';
import Pharmacy from './pages/Pharmacy';
import Orders from './pages/Orders';
import VideoConsult from './pages/VideoConsult';
import Vaccinations from './pages/Vaccinations';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Payment from './pages/Payment';
import VideoCall from './pages/VideoCall';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Vault from './pages/Vault';

// Portal Login
import PortalLogin from './pages/PortalLogin';

// Hospital Admin
import HospitalAdminDashboard from './pages/HospitalAdmin/Dashboard';
import HospitalAdminDoctors from './pages/HospitalAdmin/Doctors';
import HospitalAdminAppointments from './pages/HospitalAdmin/Appointments';
import HospitalAdminProfile from './pages/HospitalAdmin/Profile';

// Pharmacy Admin
import PharmacyAdminDashboard from './pages/PharmacyAdmin/Dashboard';
import PharmacyAdminMedicines from './pages/PharmacyAdmin/Medicines';
import PharmacyAdminOrders from './pages/PharmacyAdmin/Orders';
import PharmacyAdminProfile from './pages/PharmacyAdmin/Profile';

// Lab Admin
import LabAdminDashboard from './pages/LabAdmin/Dashboard';
import LabAdminTests from './pages/LabAdmin/Tests';
import LabAdminBookings from './pages/LabAdmin/Bookings';
import LabAdminReports from './pages/LabAdmin/Reports';

// Super Admin
import SuperAdminDashboard from './pages/SuperAdmin/Dashboard';
import SuperAdminAccounts from './pages/SuperAdmin/Accounts';
import SuperAdminPayments from './pages/SuperAdmin/Payments';
import SuperAdminQRSettings from './pages/SuperAdmin/QRSettings';
import SuperAdminChatbot from './pages/SuperAdmin/Chatbot';

// Route guards
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function PortalRoute({ children, requiredRole }) {
  const { portalUser, portalToken } = usePortalAuth();
  if (!portalToken || !portalUser) return <Navigate to="/portal" replace />;
  if (requiredRole && portalUser.role !== requiredRole) return <Navigate to="/portal" replace />;
  if (!portalUser.isApproved) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1rem', background:'#f8fafc' }}>
      <div style={{ fontSize:'3rem' }}>⏳</div>
      <h2 style={{ color:'#1e293b' }}>Account Pending Approval</h2>
      <p style={{ color:'#64748b' }}>Your portal account is awaiting Super Admin approval.</p>
    </div>
  );
  return children;
}

// Detect if current path is a portal route (no Navbar or Chatbot shown)
const PORTAL_PATHS = ['/portal', '/hospital-admin', '/pharmacy-admin', '/lab-admin', '/admin', '/video-call'];

function AppLayout({ children }) {
  const location = useLocation();
  const isPortal = PORTAL_PATHS.some(p => location.pathname.startsWith(p));
  return (
    <div className="app-layout" style={{ flexDirection: 'column' }}>
      {!isPortal && <Navbar />}
      <main className="main-content">{children}</main>
      {!isPortal && <Chatbot />}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <PortalAuthProvider>
            <AppLayout>
              <Routes>
                {/* Public / Patient */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Patient Protected */}
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/hospitals" element={<ProtectedRoute><Hospitals /></ProtectedRoute>} />
                <Route path="/doctors" element={<ProtectedRoute><Doctors /></ProtectedRoute>} />
                <Route path="/doctors/:id" element={<ProtectedRoute><DoctorDetail /></ProtectedRoute>} />
                <Route path="/appointments" element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
                <Route path="/appointments/book" element={<ProtectedRoute><BookAppointment /></ProtectedRoute>} />
                <Route path="/diagnostics" element={<ProtectedRoute><Diagnostics /></ProtectedRoute>} />
                <Route path="/pharmacy" element={<ProtectedRoute><Pharmacy /></ProtectedRoute>} />
                <Route path="/pharmacy/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                <Route path="/video-consult" element={<ProtectedRoute><VideoConsult /></ProtectedRoute>} />
                <Route path="/vaccinations" element={<ProtectedRoute><Vaccinations /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
                <Route path="/vault" element={<ProtectedRoute><Vault /></ProtectedRoute>} />
                <Route path="/video-call/:roomId" element={<ProtectedRoute><VideoCall /></ProtectedRoute>} />

                {/* Portal Login (no auth needed) */}
                <Route path="/portal" element={<PortalLogin />} />

                {/* Hospital Admin */}
                <Route path="/hospital-admin/dashboard" element={<PortalRoute requiredRole="HOSPITAL_ADMIN"><HospitalAdminDashboard /></PortalRoute>} />
                <Route path="/hospital-admin/doctors" element={<PortalRoute requiredRole="HOSPITAL_ADMIN"><HospitalAdminDoctors /></PortalRoute>} />
                <Route path="/hospital-admin/appointments" element={<PortalRoute requiredRole="HOSPITAL_ADMIN"><HospitalAdminAppointments /></PortalRoute>} />
                <Route path="/hospital-admin/profile" element={<PortalRoute requiredRole="HOSPITAL_ADMIN"><HospitalAdminProfile /></PortalRoute>} />

                {/* Pharmacy Admin */}
                <Route path="/pharmacy-admin/dashboard" element={<PortalRoute requiredRole="PHARMACY_ADMIN"><PharmacyAdminDashboard /></PortalRoute>} />
                <Route path="/pharmacy-admin/medicines" element={<PortalRoute requiredRole="PHARMACY_ADMIN"><PharmacyAdminMedicines /></PortalRoute>} />
                <Route path="/pharmacy-admin/orders" element={<PortalRoute requiredRole="PHARMACY_ADMIN"><PharmacyAdminOrders /></PortalRoute>} />
                <Route path="/pharmacy-admin/profile" element={<PortalRoute requiredRole="PHARMACY_ADMIN"><PharmacyAdminProfile /></PortalRoute>} />

                {/* Lab Admin */}
                <Route path="/lab-admin/dashboard" element={<PortalRoute requiredRole="LAB_ADMIN"><LabAdminDashboard /></PortalRoute>} />
                <Route path="/lab-admin/tests" element={<PortalRoute requiredRole="LAB_ADMIN"><LabAdminTests /></PortalRoute>} />
                <Route path="/lab-admin/bookings" element={<PortalRoute requiredRole="LAB_ADMIN"><LabAdminBookings /></PortalRoute>} />
                <Route path="/lab-admin/reports" element={<PortalRoute requiredRole="LAB_ADMIN"><LabAdminReports /></PortalRoute>} />

                {/* Super Admin */}
                <Route path="/admin/dashboard" element={<PortalRoute requiredRole="SUPER_ADMIN"><SuperAdminDashboard /></PortalRoute>} />
                <Route path="/admin/accounts" element={<PortalRoute requiredRole="SUPER_ADMIN"><SuperAdminAccounts /></PortalRoute>} />
                <Route path="/admin/payments" element={<PortalRoute requiredRole="SUPER_ADMIN"><SuperAdminPayments /></PortalRoute>} />
                <Route path="/admin/qr-settings" element={<PortalRoute requiredRole="SUPER_ADMIN"><SuperAdminQRSettings /></PortalRoute>} />
                <Route path="/admin/chatbot" element={<PortalRoute requiredRole="SUPER_ADMIN"><SuperAdminChatbot /></PortalRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppLayout>
          </PortalAuthProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
