import { useState } from 'react';
import LoginPage from './features/auth/LoginPage';
import SupervisorReportsPage from './features/supervisor/SupervisorReportsPage';
import TechnicianDashboardPage from './features/technician/TechnicianDashboardPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('techcontrol_user');
    return raw ? JSON.parse(raw) : null;
  });

  function handleLogout() {
    localStorage.removeItem('techcontrol_token');
    localStorage.removeItem('techcontrol_user');
    setUser(null);
  }

  if (!user) return <LoginPage onLogin={setUser} />;

  return (
<div className="min-h-screen bg-slate-950 text-slate-100">
  <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/80 px-5 py-4">
      <div className="flex items-center gap-3">
        <span className="font-semibold tracking-tight text-white">TechControl</span>
        <span className="text-slate-600">—</span>
        <span className="text-sm text-slate-300">{user.empresaNombre}</span>
        <span className="rounded-md border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-xs font-medium text-indigo-300">
          {user.rol}
        </span>
      </div>
      <button
        onClick={handleLogout}
        className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
      >
        Cerrar sesión
      </button>
    </header>
    <main>
      {user.rol === 'SUPERVISOR' && <SupervisorReportsPage />}
      {user.rol === 'TECNICO' && <TechnicianDashboardPage />}
    </main>
  </div>
</div>
  );
}