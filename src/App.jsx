import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboards from './pages/Dashboards';
import DashboardView from './pages/DashboardView';
import Kpis from './pages/Kpis';
import Datasets from './pages/Datasets';

function Gate({ children, guest }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center-note">Loading…</p>;
  if (guest) return user ? <Navigate to="/" replace /> : children;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Gate guest><Auth mode="login" /></Gate>} />
      <Route path="/register" element={<Gate guest><Auth mode="register" /></Gate>} />
      <Route element={<Gate><Layout /></Gate>}>
        <Route path="/" element={<Dashboards />} />
        <Route path="/dashboards/:id" element={<DashboardView />} />
        <Route path="/kpis" element={<Kpis />} />
        <Route path="/data" element={<Datasets />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
