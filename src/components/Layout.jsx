import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">BI Dashboard</div>
        <nav>
          <NavLink to="/" end>Dashboards</NavLink>
          <NavLink to="/kpis">KPI monitor</NavLink>
          <NavLink to="/data">Data sources</NavLink>
        </nav>
        <div className="sidebar-foot">
          <div className="who"><strong>{user.name}</strong><span>{user.email}</span></div>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
