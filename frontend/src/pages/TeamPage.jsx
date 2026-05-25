import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Btn, Modal, Input, Select, Spinner, Avatar, Badge } from '../components/UI';
import toast from 'react-hot-toast';

export default function TeamPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchUsers = () =>
    api.get('/users').then(r => setUsers(r.data.users)).finally(() => setLoading(false));

  useEffect(() => { fetchUsers(); }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  function validate() {
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Valid email required';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function addMember(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await api.post('/auth/signup', form);
      toast.success(`${form.name} added to the team!`);
      setShowAdd(false);
      setForm({ name: '', email: '', password: '', role: 'member' });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  }

  async function toggleRole(userId, currentRole) {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      toast.success(`Role updated to ${newRole}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update role');
    }
  }

  async function removeUser(userId, name) {
    if (!confirm(`Remove ${name} from the team? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success(`${name} removed`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove user');
    }
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const adminCount  = users.filter(u => u.role === 'admin').length;
  const memberCount = users.filter(u => u.role === 'member').length;

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Spinner size={28} />
    </div>
  );

  return (
    <div className="fade-in" style={{ maxWidth: 860 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 26, fontWeight: 800, color: '#0f172a' }}>Team</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
            {users.length} member{users.length !== 1 ? 's' : ''} · {adminCount} admin{adminCount !== 1 ? 's' : ''} · {memberCount} member{memberCount !== 1 ? 's' : ''}
          </p>
        </div>
        <Btn onClick={() => { setShowAdd(true); setErrors({}); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Member
        </Btn>
      </div>

      {/* Stats cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Members', value: users.length, color: '#4f46e5', bg: '#eef2ff', icon: '👥' },
          { label: 'Admins',        value: adminCount,   color: '#7c3aed', bg: '#f5f3ff', icon: '⭐' },
          { label: 'Members',       value: memberCount,  color: '#0284c7', bg: '#f0f9ff', icon: '👤' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, borderRadius: 14, padding: '18px 22px',
            border: `1px solid ${s.color}22`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: 13, color: '#64748b', fontWeight: 500 }}>{s.label}</p>
              <p style={{ margin: 0, fontSize: 32, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</p>
            </div>
            <span style={{ fontSize: 30 }}>{s.icon}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"
          style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members…"
          style={{ width: '100%', padding: '9px 14px 9px 34px', border: '1.5px solid #e2e8f0',
            borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
      </div>

      {/* Members list */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e2e8f0', overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#94a3b8' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>👥</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#1e293b', margin: '0 0 4px' }}>No members found</p>
            <p style={{ margin: 0, fontSize: 14 }}>Try a different search</p>
          </div>
        ) : (
          filtered.map((u, i) => {
            const isCurrentUser = u.id === currentUser.id;
            const avatarColor = u.role === 'admin' ? '#7c3aed' : '#4f46e5';
            const avatarBg    = u.role === 'admin' ? '#f5f3ff'  : '#eef2ff';
            const joinDate = new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            return (
              <div key={u.id} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '18px 24px',
                borderTop: i > 0 ? '1px solid #f1f5f9' : 'none',
                background: isCurrentUser ? '#fafbff' : '#fff',
                transition: 'background 0.15s',
              }}>
                {/* Avatar */}
                <Avatar name={u.name} size={46} bg={avatarBg} color={avatarColor} />

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{u.name}</span>
                    <Badge
                      bg={u.role === 'admin' ? '#ede9fe' : '#f1f5f9'}
                      color={u.role === 'admin' ? '#5b21b6' : '#475569'}>
                      {u.role === 'admin' ? '⭐ Admin' : 'Member'}
                    </Badge>
                    {isCurrentUser && (
                      <Badge bg="#dcfce7" color="#166534">You</Badge>
                    )}
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>{u.email}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>Joined {joinDate}</p>
                </div>

                {/* Actions */}
                {!isCurrentUser && (
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <Btn
                      size="sm"
                      variant={u.role === 'admin' ? 'secondary' : 'success'}
                      onClick={() => toggleRole(u.id, u.role)}
                      style={{ minWidth: 110 }}>
                      {u.role === 'admin' ? '→ Make Member' : '→ Make Admin'}
                    </Btn>
                    <Btn size="sm" variant="danger" onClick={() => removeUser(u.id, u.name)}>
                      Remove
                    </Btn>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Member Modal */}
      {showAdd && (
        <Modal title="Add Team Member" onClose={() => { setShowAdd(false); setErrors({}); }}>
          <form onSubmit={addMember}>
            <Input
              label="Full Name *"
              value={form.name}
              onChange={set('name')}
              placeholder="Jane Smith"
              error={errors.name}
              autoFocus
            />
            <Input
              label="Email Address *"
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="jane@company.com"
              error={errors.email}
            />
            <Input
              label="Temporary Password *"
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="Min. 6 characters"
              error={errors.password}
              hint="The user can change this after logging in"
            />
            <Select label="Role" value={form.role} onChange={set('role')}>
              <option value="member">Member — Can view and work on assigned projects</option>
              <option value="admin">Admin — Full access to all projects and settings</option>
            </Select>

            {/* Role explanation */}
            <div style={{ background: '#f8fafc', borderRadius: 10, padding: '12px 14px', marginBottom: 20,
              border: '1px solid #e2e8f0', fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>
              {form.role === 'admin' ? (
                <><strong style={{ color: '#5b21b6' }}>⭐ Admin</strong> can create/delete projects, manage all members, and view all tasks across the workspace.</>
              ) : (
                <><strong style={{ color: '#4f46e5' }}>👤 Member</strong> can view and update tasks in projects they're added to, but cannot manage team settings.</>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Btn variant="secondary" onClick={() => { setShowAdd(false); setErrors({}); }}>Cancel</Btn>
              <Btn type="submit" disabled={saving}>
                {saving ? 'Adding…' : 'Add Member'}
              </Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
