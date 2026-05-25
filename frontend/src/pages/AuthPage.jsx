import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Btn, Input, Spinner } from '../components/UI';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  function validate() {
    const errs = {};
    if (mode === 'signup' && form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Valid email required';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await signup(form.name, form.email, form.password);
        toast.success('Account created!');
      }
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 40%, #e0f2fe 100%)',
      padding: 16,
    }}>
      <div style={{
        background: '#fff', borderRadius: 22, padding: 40, width: '100%', maxWidth: 420,
        boxShadow: '0 10px 50px rgba(79,70,229,0.12)',
      }} className="fade-in">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, background: '#4f46e5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2">
                <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
              </svg>
            </div>
            <span style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.5px' }}>TaskForge</span>
          </div>
          <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
            {mode === 'login' ? 'Sign in to your workspace' : 'Create your free account'}
          </p>
        </div>

        {/* Demo hint */}
        {mode === 'login' && (
          <div style={{
            background: '#eef2ff', borderRadius: 10, padding: '10px 14px', marginBottom: 22,
            fontSize: 13, color: '#4f46e5', border: '1px solid #c7d2fe', lineHeight: 1.6,
          }}>
            <strong>Demo credentials</strong><br/>
            <span style={{ opacity: 0.8 }}>admin@demo.com / admin123</span><br/>
            <span style={{ opacity: 0.8 }}>bob@demo.com / bob123</span>
          </div>
        )}

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <Input label="Full Name" value={form.name} onChange={set('name')}
              placeholder="Jane Smith" error={errors.name} autoFocus />
          )}
          <Input label="Email Address" type="email" value={form.email} onChange={set('email')}
            placeholder="you@example.com" error={errors.email} autoFocus={mode === 'login'} />
          <Input label="Password" type="password" value={form.password} onChange={set('password')}
            placeholder="••••••••" error={errors.password}
            hint={mode === 'signup' ? 'Minimum 6 characters' : undefined} />

          <Btn type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '11px', fontSize: 15, marginTop: 4 }}>
            {loading ? <Spinner size={18} color="#fff" /> : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </Btn>
        </form>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: 14, color: '#64748b' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setErrors({}); }}
            style={{ background: 'none', border: 'none', color: '#4f46e5', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
            {mode === 'login' ? 'Sign up free' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
