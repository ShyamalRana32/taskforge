import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, StatusBadge, PriorityBadge, Avatar, Btn } from '../components/UI';
import toast from 'react-hot-toast';

export default function TasksPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriority] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');

  const fetch = () =>
    api.get('/tasks').then(r => setTasks(r.data.tasks)).finally(() => setLoading(false));

  useEffect(() => { fetch(); }, []);

  async function updateStatus(taskId, status) {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
    } catch { toast.error('Failed to update'); }
  }

  async function deleteTask(taskId) {
    if (!confirm('Delete this task?')) return;
    try { await api.delete(`/tasks/${taskId}`); toast.success('Deleted'); fetch(); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed to delete'); }
  }

  const today = new Date();
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < today && t.status !== 'done');

  let filtered = tasks
    .filter(t => statusFilter === 'all' || t.status === statusFilter)
    .filter(t => priorityFilter === 'all' || t.priority === priorityFilter)
    .filter(t =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.project?.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.assignee?.name?.toLowerCase().includes(search.toLowerCase())
    );

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === 'dueDate') return (a.dueDate || '9999') > (b.dueDate || '9999') ? 1 : -1;
    if (sortBy === 'priority') {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={28}/></div>;

  return (
    <div className="fade-in" style={{ maxWidth: 960 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#0f172a' }}>All Tasks</h1>
        <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>{tasks.length} tasks across your projects</p>
      </div>

      {overdue.length > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 12, padding: '12px 18px',
          marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
          <div>
            <p style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#dc2626' }}>{overdue.length} task{overdue.length > 1 ? 's' : ''} overdue</p>
            <p style={{ margin: 0, fontSize: 13, color: '#ef4444' }}>{overdue.map(t => t.title).join(' · ')}</p>
          </div>
        </div>
      )}

      {/* Filters bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks…"
            style={{ width: '100%', padding: '8px 12px 8px 32px', border: '1.5px solid #e2e8f0',
              borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, background: '#fff' }}>
          <option value="all">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={priorityFilter} onChange={e => setPriority(e.target.value)}
          style={{ padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, background: '#fff' }}>
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)}
          style={{ padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, background: '#fff' }}>
          <option value="createdAt">Newest First</option>
          <option value="dueDate">Due Date</option>
          <option value="priority">Priority</option>
        </select>
      </div>

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        {[
          { label: 'Total', count: tasks.length, bg: '#f1f5f9', color: '#475569' },
          { label: 'To Do', count: tasks.filter(t => t.status === 'todo').length, bg: '#f1f5f9', color: '#64748b' },
          { label: 'In Progress', count: tasks.filter(t => t.status === 'in_progress').length, bg: '#ede9fe', color: '#5b21b6' },
          { label: 'Done', count: tasks.filter(t => t.status === 'done').length, bg: '#dcfce7', color: '#166534' },
          { label: 'Overdue', count: overdue.length, bg: '#fee2e2', color: '#dc2626' },
        ].map(s => (
          <span key={s.label} style={{ background: s.bg, color: s.color, fontSize: 13, fontWeight: 600,
            padding: '5px 14px', borderRadius: 20 }}>
            {s.label}: {s.count}
          </span>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e2e8f0', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#94a3b8' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
            <p style={{ fontSize: 15, fontWeight: 600, margin: '0 0 4px', color: '#1e293b' }}>No tasks found</p>
            <p style={{ margin: 0, fontSize: 14 }}>Try adjusting your filters</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Task', 'Project', 'Assignee', 'Status', 'Priority', 'Due Date', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700,
                    color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.6px', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => {
                const od = t.dueDate && new Date(t.dueDate) < today && t.status !== 'done';
                const canDel = user.role === 'admin' || t.createdById === user.id;
                return (
                  <tr key={t.id} style={{ borderTop: '1px solid #f1f5f9', background: od ? '#fff8f8' : i % 2 ? '#fafafa' : '#fff' }}>
                    <td style={{ padding: '13px 16px', maxWidth: 240 }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: '#0f172a' }}>{t.title}</p>
                      {t.description && (
                        <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8', overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {t.description.slice(0, 55)}{t.description.length > 55 ? '…' : ''}
                        </p>
                      )}
                    </td>
                    <td style={{ padding: '13px 16px' }}>
                      <button onClick={() => navigate(`/projects/${t.projectId}`)}
                        style={{ background: 'none', border: 'none', color: '#4f46e5', fontSize: 13,
                          fontWeight: 500, cursor: 'pointer', padding: 0 }}>
                        {t.project?.name}
                      </button>
                    </td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        {t.assignee ? (
                          <><Avatar name={t.assignee.name} size={26} bg="#eef2ff" color="#4f46e5"/>
                          <span style={{ fontSize: 13, color: '#475569' }}>{t.assignee.name.split(' ')[0]}</span></>
                        ) : <span style={{ fontSize: 13, color: '#94a3b8' }}>—</span>}
                      </div>
                    </td>
                    <td style={{ padding: '13px 16px' }}>
                      <select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}
                        style={{ fontSize: 12, padding: '4px 8px', border: 'none', borderRadius: 12, cursor: 'pointer',
                          fontFamily: 'inherit', fontWeight: 600,
                          background: t.status === 'done' ? '#dcfce7' : t.status === 'in_progress' ? '#ede9fe' : '#f1f5f9',
                          color: t.status === 'done' ? '#166534' : t.status === 'in_progress' ? '#5b21b6' : '#475569' }}>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                    <td style={{ padding: '13px 16px' }}><PriorityBadge priority={t.priority}/></td>
                    <td style={{ padding: '13px 16px' }}>
                      {t.dueDate ? (
                        <span style={{ fontSize: 12, color: od ? '#dc2626' : '#94a3b8', fontWeight: od ? 600 : 400 }}>
                          {od ? '⚠ ' : ''}{t.dueDate}
                        </span>
                      ) : <span style={{ color: '#e2e8f0' }}>—</span>}
                    </td>
                    <td style={{ padding: '13px 16px' }}>
                      {canDel && (
                        <Btn size="sm" variant="danger" onClick={() => deleteTask(t.id)}>Delete</Btn>
                      )}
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
