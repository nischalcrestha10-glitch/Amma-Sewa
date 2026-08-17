import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Sidebar from './components/Sidebar';
import { useAuth } from './context/AuthContext';
import FchvDashboard from './pages/FchvDashboard';
import FchvMothers from './pages/FchvMothers';
import FchvSOS from './pages/FchvSOS';
import Landing from './pages/Landing';
import Login from './pages/Login';
import MotherCheckin from './pages/MotherCheckin';
import MotherDashboard from './pages/MotherDashboard';
import MotherHistory from './pages/MotherHistory';
import Register from './pages/Register';
import StaffDashboard from './pages/StaffDashboard';
import StaffFchvAccess from './pages/StaffFchvAccess';
import StaffSOS from './pages/StaffSOS';
import StaffTriage from './pages/StaffTriage';
import PortalPages, {
  ANCAppointments,
  DailyCheckIn,
  EmergencySOS,
  FollowUps,
  HealthResources,
  MotherProfile,
  Notifications,
  PregnancyTracker,
} from './pages/PortalPages';

function AppLayout({ children }) {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <div className={user ? 'min-h-[calc(100vh-65px)] lg:flex' : ''}>
        <Sidebar />
        <main className={user ? 'flex-1 bg-slate-50 p-5 lg:p-8' : ''}>{children}</main>
      </div>
    </>
  );
}

function HomeRedirect() {
  const { user, dashboardPath } = useAuth();
  return user ? <Navigate to={dashboardPath()} replace /> : <Landing />;
}

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute role="Mother" />}>
            <Route path="/mother/dashboard" element={<MotherDashboard />} />
            <Route path="/mother/profile" element={<MotherProfile />} />
            <Route path="/mother/pregnancy" element={<PregnancyTracker />} />
            <Route path="/mother/checkin" element={<DailyCheckIn />} />
            <Route path="/mother/anc" element={<ANCAppointments />} />
            <Route path="/mother/sos" element={<EmergencySOS />} />
            <Route path="/mother/history" element={<MotherHistory />} />
          </Route>

          <Route element={<RoleRoute role="FCHV" />}>
            <Route path="/fchv/dashboard" element={<FchvDashboard />} />
            <Route path="/fchv/mothers" element={<FchvMothers />} />
            <Route path="/fchv/sos" element={<FchvSOS />} />
          </Route>

          <Route element={<RoleRoute role="Health Post Staff" />}>
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            <Route path="/staff/fchv-access" element={<StaffFchvAccess />} />
            <Route path="/staff/triage" element={<StaffTriage />} />
            <Route path="/staff/anc" element={<ANCAppointments />} />
            <Route path="/staff/sos" element={<StaffSOS />} />
          </Route>

          <Route path="/followups" element={<FollowUps />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        <Route path="/about" element={<PortalPages page="about" />} />
        <Route path="/how-it-works" element={<PortalPages page="how" />} />
        <Route path="/resources" element={<HealthResources />} />
        <Route path="/resources/:id" element={<HealthResources />} />

        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </AppLayout>
  );
}
