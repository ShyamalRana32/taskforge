import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Spinner, StatusBadge, PriorityBadge, Avatar } from '../components/UI';

const COLOR_MAP = {
  indigo: { bg: '#eef2ff', text: '#3730a3', bar: '#818cf8' },
  violet: { bg: '#f5f3ff', text: '#5b21b6', bar: '#a78bfa' },
  sky:    { bg: '#f0f9ff', text: '#075985', bar: '#38bdf8' },
  green:  { bg: '#f0fdf4', text: '#166534', bar: '#4ade80' },
  amber:  { bg: '#fffbeb', text: '#92400e', bar: '#fbbf24' },
  coral:  { bg: '#fff1f0', text: '#9f1239', bar: '#fb7185' },
  rose:   { bg: '#fff1f2', text: '#9f1239', bar: '#f43f5e' },
};

function StatCard({ label, value, color, bg, icon }) {
  return (
    <div style={{ background: bg, borderRadius: 14, padding: '20px 22px', border: `1px solid ${color}33` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ margin: '0 0 6px', fontSize: 13, color: '#64748b', fontWeight: 500 }}>{label}</p>
          <p style={{ margin: 0, fontSize: 36, fontWeight: 800, color, lineHeight: 1 }}>{value}</p>
        </div>
        <div style={{ fontSize: 28 }}>{icon}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/users/stats'),
      api.get('/projects'),
      api.get('/tasks'),
    ]).then(([s, p, t]) => {
      setStats(s.data.stats);
      setProjects(p.data.projects.slice(0, 4));
      setTasks(t.data.tasks.slice(0, 8));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <Spinner size={32} />
    </div>
  );

  const pct = stats.totalTasks ? Math.round(stats.done / stats.totalTasks * 100) : 0;
  const today = new Date();

  return (
    <div className="fade-in" style={{ maxWidth: 960 }}>
      {/* Header */}
      <div style={{ marginBottom: 30 }}>
        <h1 style={{ margin: '0 0 4px', fontSize: 28, fontWeight: 800, color: '#0f172a' }}>
          Good {today.getHours() < 12 ? 'morning' : today.getHours() < 17 ? 'afternoon' : 'evening'}, {user.name.split(' ')[0]} 👋
        </h1>
        <p style={{ margin: 0, color: '#64748b', fontSize: 15 }}>Here's what's happening in your workspace</p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Projects"    value={stats.projects}    color="#4f46e5" bg="#eef2ff" icon="📋"/>
        <StatCard label="In Progress" value={stats.inProgress}  color="#7c3aed" bg="#f5f3ff" icon="⚡"/>
        <StatCard label="Completed"   value={stats.done}        color="#16a34a" bg="#f0fdf4" icon="✅"/>
        <StatCard label="Overdue"     value={stats.overdue}     color="#dc2626" bg="#fef2f2" icon="⚠️"/>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Progress ring */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700 }}>Overall Progress</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ position: 'relative', width: 100, height: 100, flexShrink: 0 }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="10"/>
                <circle cx="50" cy="50" r="40" fill="none" stroke="#4f46e5" strokeWidth="10"
                  strokeDasharray={`${pct * 2.51} 251`} strokeDashoffset="63" strokeLinecap="round"/>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>{pct}%</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              {[
                { label: 'Done', count: stats.done, color: '#16a34a' },
                { label: 'In Progress', count: stats.inProgress, color: '#7c3aed' },
                { label: 'To Do', count: stats.todo, color: '#94a3b8' },
              ].map(s => (
                <div key={s.label} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: '#64748b' }}>{s.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{s.count}</span>
                  </div>
                  <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                    <div style={{ height: '100%', borderRadius: 3, background: s.color,
                      width: stats.totalTasks ? `${s.count / stats.totalTasks * 100}%` : '0%',
                      transition: 'width 0.6s ease' }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Projects snapshot */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Active Projects</h3>
            <button onClick={() => navigate('/projects')}
              style={{ background: 'none', border: 'none', color: '#4f46e5', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              View all →
            </button>
          </div>
          {projects.map(p => {
            const total = (p.tasks?.length) || 0;
            const done  = (p.tasks?.filter(t => t.status === 'done').length) || 0;
            const pp = total ? Math.round(done / total * 100) : 0;
            const col = COLOR_MAP[p.color] || COLOR_MAP.indigo;
            return (
              <div key={p.id} onClick={() => navigate(`/projects/${p.id}`)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                  borderBottom: '1px solid #f8fafc', cursor: 'pointer' }}>
                <div style={{ width: 38, height: 38, borderRadius: 9, background: col.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 }}>📁</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 600, color: '#0f172a',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                  <div style={{ height: 4, background: '#f1f5f9', borderRadius: 2 }}>
                    <div style={{ height: '100%', borderRadius: 2, background: col.bar, width: `${pp}%` }}/>
                  </div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: col.text, flexShrink: 0 }}>{pp}%</span>
              </div>
            );
          })}
          {projects.length === 0 && <p style={{ color: '#94a3b8', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>No projects yet</p>}
        </div>
      </div>

      {/* Recent tasks table */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #f1f5f9' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Recent Tasks</h3>
          <button onClick={() => navigate('/tasks')}
            style={{ background: 'none', border: 'none', color: '#4f46e5', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            View all →
          </button>
        </div>
        {tasks.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>No tasks yet</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Task', 'Project', 'Assignee', 'Status', 'Priority', 'Due'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((t, i) => {
                const od = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
                return (
                  <tr key={t.id} style={{ borderTop: '1px solid #f8fafc', background: od ? '#fff8f8' : i % 2 === 0 ? '#fff' : '#fafafa' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{t.title}</p>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 13, color: '#64748b' }}>{t.project?.name}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        {t.assignee && <><Avatar name={t.assignee.name} size={26} bg="#eef2ff" color="#4f46e5"/>
                        <span style={{ fontSize: 13, color: '#475569' }}>{t.assignee.name.split(' ')[0]}</span></>}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}><StatusBadge status={t.status}/></td>
                    <td style={{ padding: '12px 16px' }}><PriorityBadge priority={t.priority}/></td>
                    <td style={{ padding: '12px 16px' }}>
                      {t.dueDate && <span style={{ fontSize: 12, color: od ? '#dc2626' : '#94a3b8', fontWeight: od ? 600 : 400 }}>
                        {od ? '⚠ ' : ''}{t.dueDate}
                      </span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
