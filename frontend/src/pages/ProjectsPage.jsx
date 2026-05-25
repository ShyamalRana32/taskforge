import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Btn, Modal, Input, Textarea, Select, Spinner, Empty } from '../components/UI';
import toast from 'react-hot-toast';

const COLOR_MAP = {
  indigo: { bg: '#eef2ff', text: '#3730a3', bar: '#818cf8', border: '#c7d2fe' },
  violet: { bg: '#f5f3ff', text: '#5b21b6', bar: '#a78bfa', border: '#ddd6fe' },
  sky:    { bg: '#f0f9ff', text: '#075985', bar: '#38bdf8', border: '#bae6fd' },
  green:  { bg: '#f0fdf4', text: '#166534', bar: '#4ade80', border: '#bbf7d0' },
  amber:  { bg: '#fffbeb', text: '#92400e', bar: '#fbbf24', border: '#fde68a' },
  coral:  { bg: '#fff1f0', text: '#9f1239', bar: '#fb7185', border: '#fecdd3' },
  rose:   { bg: '#fff1f2', text: '#9f1239', bar: '#f43f5e', border: '#fecdd3' },
};

const COLORS = Object.keys(COLOR_MAP);

export default function ProjectsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: 'indigo', dueDate: '' });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const fetch = () => api.get('/projects').then(r => { setProjects(r.data.projects); setLoading(false); });
  useEffect(() => { fetch(); }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function create(e) {
    e.preventDefault();
    if (!form.name.trim()) { setErrors({ name: 'Project name required' }); return; }
    setSaving(true);
    try {
      await api.post('/projects', form);
      toast.success('Project created!');
      setShowNew(false);
      setForm({ name: '', description: '', color: 'indigo', dueDate: '' });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create project');
    } finally {
      setSaving(false);
    }
  }

  async function del(id, e) {
    e.stopPropagation();
    if (!confirm('Delete project and all its tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  }

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={28} /></div>;

  return (
    <div className="fade-in" style={{ maxWidth: 960 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#0f172a' }}>Projects</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <Btn onClick={() => setShowNew(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Project
        </Btn>
      </div>

      <div style={{ position: 'relative', marginBottom: 24 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"
          style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects…"
          style={{ width: '100%', padding: '10px 14px 10px 36px', border: '1.5px solid #e2e8f0',
            borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
      </div>

      {filtered.length === 0 ? (
        <Empty icon="📋" title="No projects yet" description="Create your first project to start organizing tasks"
          action={<Btn onClick={() => setShowNew(true)}>Create Project</Btn>}/>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 18 }}>
          {filtered.map(p => {
            const col = COLOR_MAP[p.color] || COLOR_MAP.indigo;
            const memberCount = p.members?.length || 0;
            const isOwner = p.ownerId === user.id;
            const canDelete = user.role === 'admin' || isOwner;
            const od = p.dueDate && new Date(p.dueDate) < new Date();

            return (
              <div key={p.id} onClick={() => navigate(`/projects/${p.id}`)}
                style={{ background: '#fff', borderRadius: 16, border: `1.5px solid ${col.border}`,
                  overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ height: 5, background: col.bar }}/>
                <div style={{ padding: '20px 22px 22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: col.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 10 }}>📁</div>
                    {canDelete && (
                      <button onClick={(e) => del(p.id, e)}
                        style={{ background: '#fee2e2', border: 'none', borderRadius: 6, padding: '4px 8px',
                          cursor: 'pointer', color: '#dc2626', fontSize: 12, fontWeight: 600 }}>
                        Delete
                      </button>
                    )}
                  </div>

                  <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{p.name}</h3>
                  <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b', lineHeight: 1.5,
                    overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {p.description || 'No description'}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ display: 'flex' }}>
                      {(p.members || []).slice(0, 3).map((m, i) => (
                        <div key={m.id} style={{ width: 28, height: 28, borderRadius: '50%', background: col.bg,
                          border: '2px solid #fff', marginLeft: i > 0 ? -8 : 0, zIndex: 3 - i,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700, color: col.text }}>
                          {m.name.slice(0, 2).toUpperCase()}
                        </div>
                      ))}
                      {memberCount > 3 && <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#f1f5f9',
                        border: '2px solid #fff', marginLeft: -8, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#64748b' }}>
                        +{memberCount - 3}
                      </div>}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      {p.dueDate && <p style={{ margin: 0, fontSize: 12, color: od ? '#dc2626' : '#94a3b8', fontWeight: od ? 600 : 400 }}>
                        {od ? '⚠ Overdue' : `Due ${p.dueDate}`}
                      </p>}
                    </div>
                  </div>

                  <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: 9 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 12, color: '#64748b' }}>Owner: {p.owner?.name?.split(' ')[0]}</span>
                      {isOwner && <span style={{ fontSize: 11, background: col.bg, color: col.text, padding: '1px 7px', borderRadius: 10, fontWeight: 600 }}>Owner</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showNew && (
        <Modal title="New Project" onClose={() => { setShowNew(false); setErrors({}); }}>
          <form onSubmit={create}>
            <Input label="Project Name *" value={form.name} onChange={set('name')}
              placeholder="e.g. Website Redesign" error={errors.name} autoFocus/>
            <Textarea label="Description" value={form.description} onChange={set('description')}
              placeholder="What is this project about?" rows={3}/>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Select label="Color Theme" value={form.color} onChange={set('color')}>
                {COLORS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </Select>
              <Input label="Due Date" type="date" value={form.dueDate} onChange={set('dueDate')}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              <Btn variant="secondary" onClick={() => { setShowNew(false); setErrors({}); }}>Cancel</Btn>
              <Btn type="submit" disabled={saving}>
                {saving ? 'Creating…' : 'Create Project'}
              </Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
