import React from 'react';

export const C = {
  bg: '#070b14',
  panel: '#0f172a',
  panel2: '#0b1220',
  border: 'rgba(148, 163, 184, 0.12)',
  borderStrong: 'rgba(148, 163, 184, 0.22)',
  text: '#f8fafc',
  muted: '#64748b',
  dim: '#94a3b8',
  green: '#22c55e',
  red: '#ef4444',
  amber: '#f59e0b',
  blue: '#38bdf8',
  purple: '#8b5cf6',
  orange: '#f97316',
};

export function Card({ children, style, onClick, accent }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'linear-gradient(145deg, #0f172a 0%, #0b1220 100%)',
        border: `1px solid ${C.border}`,
        borderRadius: 16,
        padding: 18,
        boxShadow: '0 10px 32px rgba(0,0,0,.22)',
        transition: 'border-color .18s ease, transform .18s ease, box-shadow .18s ease',
        cursor: onClick ? 'pointer' : 'default',
        borderLeft: accent ? `3px solid ${accent}` : undefined,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = C.borderStrong;
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 14px 40px rgba(0,0,0,.32)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = C.border;
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.boxShadow = '0 10px 32px rgba(0,0,0,.22)';
        }
      }}
    >
      {children}
    </div>
  );
}

export function Header({ eyebrow, title, right, style }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12, gap: 10, ...style }}>
      <div>
        {eyebrow && (
          <div style={{ fontSize: 10, color: C.muted, letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 3 }}>
            {eyebrow}
          </div>
        )}
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.text, letterSpacing: -0.2 }}>{title}</h3>
      </div>
      {right && <div style={{ fontSize: 10, color: C.muted, whiteSpace: 'nowrap' }}>{right}</div>}
    </div>
  );
}

export function Pill({ children, color = C.purple, style }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        background: `${color}18`,
        color,
        border: `1px solid ${color}33`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export function Metric({ label, value, color = C.text, sub }) {
  return (
    <div
      style={{
        background: C.panel2,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '12px 14px',
        minWidth: 0,
      }}
    >
      <div style={{ fontSize: 10, color: C.muted, letterSpacing: 0.7, textTransform: 'uppercase', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, color, letterSpacing: -0.3, overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: C.dim, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export function Button({ children, onClick, disabled, variant = 'primary', style }) {
  const primary = variant === 'primary';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? C.panel2 : primary ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(139,92,246,.12)',
        color: C.text,
        border: primary ? 'none' : `1px solid ${C.purple}55`,
        borderRadius: 10,
        padding: '8px 14px',
        fontWeight: 700,
        fontSize: 12,
        cursor: disabled ? 'wait' : 'pointer',
        transition: 'opacity .15s, transform .15s',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function EmptyState({ children, style }) {
  return (
    <div style={{ padding: '22px 12px', textAlign: 'center', color: C.muted, fontSize: 13, lineHeight: 1.5, ...style }}>
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, right }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
      <div>
        {eyebrow && (
          <div style={{ fontSize: 11, color: C.muted, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 }}>
            {eyebrow}
          </div>
        )}
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 900, letterSpacing: -0.4, color: C.text }}>{title}</h2>
      </div>
      {right}
    </div>
  );
}
