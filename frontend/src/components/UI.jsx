import { useState } from 'react';

/* ── Button ── */
export function Btn({ children, variant = 'primary', size = 'md', onClick, disabled, type = 'button', style = {} }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none',
    borderRadius: 8, fontFamily: 'inherit', fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.15s', opacity: disabled ? 0.55 : 1, whiteSpace: 'nowrap',
  };
  const sizes = { sm: { padding: '5px 12px', fontSize: 12 }, md: { padding: '8px 16px', fontSize: 14 }, lg: { padding: '11px 22px', fontSize: 15 } };
  const variants = {
    primary:   { background: '#4f46e5', color: '#fff' },
    secondary: { background: '#f1f5f9', color: '#1e293b' },
    danger:    { background: '#fee2e2', color: '#dc2626' },
    ghost:     { background: 'transparent', color: '#475569' },
    success:   { background: '#dcfce7', color: '#166534' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

/* ── Input ── */
export function Input({ label, error, hint, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>{label}</label>}
      <input {...props} style={{
        width: '100%', padding: '9px 12px', border: `1.5px solid ${error ? '#f87171' : '#e2e8f0'}`,
        borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff', color: '#0f172a',
        fontFamily: 'inherit', transition: 'border-color 0.15s',
        ...props.style
      }}
        onFocus={e => e.target.style.borderColor = '#818cf8'}
        onBlur={e => e.target.style.borderColor = error ? '#f87171' : '#e2e8f0'}
      />
      {hint && !error && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{hint}</p>}
      {error && <p style={{ fontSize: 12, color: '#dc2626', marginTop: 4 }}>{error}</p>}
    </div>
  );
}

/* ── Textarea ── */
export function Textarea({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>{label}</label>}
      <textarea {...props} rows={props.rows || 3} style={{
        width: '100%', padding: '9px 12px', border: `1.5px solid ${error ? '#f87171' : '#e2e8f0'}`,
        borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff', color: '#0f172a',
        fontFamily: 'inherit', resize: 'vertical', ...props.style
      }}
        onFocus={e => e.target.style.borderColor = '#818cf8'}
        onBlur={e => e.target.style.borderColor = error ? '#f87171' : '#e2e8f0'}
      />
      {error && <p style={{ fontSize: 12, color: '#dc2626', marginTop: 4 }}>{error}</p>}
    </div>
  );
}

/* ── Select ── */
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>{label}</label>}
      <select {...props} style={{
        width: '100%', padding: '9px 12px', border: `1.5px solid ${error ? '#f87171' : '#e2e8f0'}`,
        borderRadius: 8, fontSize: 14, outline: 'none', background: '#fff', color: '#0f172a',
        fontFamily: 'inherit', cursor: 'pointer', ...props.style
      }}>
        {children}
      </select>
      {error && <p style={{ fontSize: 12, color: '#dc2626', marginTop: 4 }}>{error}</p>}
    </div>
  );
}

/* ── Modal ── */
export function Modal({ title, children, onClose, width = 520 }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="scale-in" style={{
        background: '#fff', borderRadius: 18, padding: 28, width: '100%', maxWidth: width,
        maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.18)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#0f172a' }}>{title}</h2>
          <button onClick={onClose} style={{
            background: '#f1f5f9', border: 'none', cursor: 'pointer', width: 32, height: 32,
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#64748b', fontSize: 18, lineHeight: 1
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Avatar ── */
export function Avatar({ name = '?', size = 32, bg = '#eef2ff', color = '#4f46e5' }) {
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: bg, color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.36, fontWeight: 700, flexShrink: 0, userSelect: 'none',
    }}>
      {initials}
    </div>
  );
}

/* ── Badge ── */
export function Badge({ children, bg = '#f1f5f9', color = '#475569', dot }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: bg, color, fontSize: 12, fontWeight: 600,
      padding: '3px 9px', borderRadius: 20, whiteSpace: 'nowrap',
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, flexShrink: 0 }} />}
      {children}
    </span>
  );
}

/* ── Spinner ── */
export function Spinner({ size = 20, color = '#4f46e5' }) {
  return (
    <div style={{
      width: size, height: size, border: `2.5px solid ${color}33`,
      borderTopColor: color, borderRadius: '50%',
      animation: 'spin 0.7s linear infinite', flexShrink: 0,
    }} />
  );
}

/* ── Empty state ── */
export function Empty({ icon, title, description, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
      {icon && <div style={{ fontSize: 40, marginBottom: 16 }}>{icon}</div>}
      <p style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>{title}</p>
      {description && <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 20 }}>{description}</p>}
      {action}
    </div>
  );
}

/* ── Status Badge ── */
const STATUS_STYLES = {
  todo:        { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8', label: 'To Do' },
  in_progress: { bg: '#ede9fe', color: '#5b21b6', dot: '#7c3aed', label: 'In Progress' },
  done:        { bg: '#dcfce7', color: '#166534', dot: '#16a34a', label: 'Done' },
};
export function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.todo;
  return <Badge bg={s.bg} color={s.color} dot={s.dot}>{s.label}</Badge>;
}

const PRIORITY_STYLES = {
  low:    { color: '#16a34a', label: 'Low' },
  medium: { color: '#d97706', label: 'Medium' },
  high:   { color: '#dc2626', label: 'High' },
};
export function PriorityBadge({ priority }) {
  const p = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium;
  return <span style={{ fontSize: 12, fontWeight: 600, color: p.color }}>● {p.label}</span>;
}

export { STATUS_STYLES, PRIORITY_STYLES };
