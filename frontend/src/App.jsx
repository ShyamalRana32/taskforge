import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import { Spinner } from './components/UI';

import AuthPage      from './pages/AuthPage';
import Dashboard     from './pages/Dashboard';
import ProjectsPage  from './pages/ProjectsPage';
import ProjectDetail from './pages/ProjectDetail';
import TasksPage     from './pages/TasksPage';
import TeamPage      from './pages/TeamPage';

/* ── Protected layout wrapper ── */
function AppLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#4f46e5',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2">
              <rect x="3" y="3" width="7" height="7" rx="1.5"/>
              <rect x="14" y="3" width="7" height="7" rx="1.5"/>
              <rect x="3" y="14" width="7" height="7" rx="1.5"/>
              <rect x="14" y="14" width="7" height="7" rx="1.5"/>
            </svg>
          </div>
          <Spinner size={24} />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{
        flex: 1, padding: '32px 36px', overflowX: 'auto',
        background: '#f8fafc', minWidth: 0,
      }}>
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center',
          marginBottom: 28, gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10,
            background: '#fff', padding: '7px 14px', borderRadius: 10,
            border: '1px solid #e2e8f0', fontSize: 14 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eef2ff',
              color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700 }}>
              {user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <span style={{ fontWeight: 500, color: '#0f172a' }}>{user.name}</span>
            <span style={{ background: user.role === 'admin' ? '#ede9fe' : '#f1f5f9',
              color: user.role === 'admin' ? '#5b21b6' : '#475569',
              fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>
              {user.role === 'admin' ? '⭐ Admin' : 'Member'}
            </span>
          </div>
        </div>

        <Routes>
          <Route path="/"                 element={<Dashboard />} />
          <Route path="/projects"         element={<ProjectsPage />} />
          <Route path="/projects/:id"     element={<ProjectDetail />} />
          <Route path="/tasks"            element={<TasksPage />} />
          <Route path="/team"             element={
            user.role === 'admin'
              ? <TeamPage />
              : <Navigate to="/" replace />
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

/* ── Auth guard for /login ── */
function LoginRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/*"     element={<AppLayout />} />
      </Routes>
    </AuthProvider>
  );
}
