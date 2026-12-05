import React, { useState, useEffect } from 'react';
import { fetchApmHistory, fetchApmStatus, fetchApmSummary } from '../utils/api';

export default function ApmActions() {
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [h, s, sum] = await Promise.all([
          fetchApmHistory(50),
          fetchApmStatus(),
          fetchApmSummary(7),
        ]);
        setHistory(h?.decisions || []);
        setStatus(s || null);
        setSummary(sum || null);
      } catch (e) {
        console.error('APM load error', e);
      }
      setLoading(false);
    }
    loadAll();
    const interval = setInterval(loadAll, 60000);
    return () => clearInterval(interval);
  }, []);

  const filteredHistory = filter === 'ALL'
    ? history
    : history.filter((d) => d.decision === filter);

  const decisionColor = {
    HOLD: '#22c55e',
    EXIT: '#ef4444',
    SCALE_OUT: '#eab308',
    TIGHTEN_STOP: '#f97316',
    SKIP: '#64748b',
  };

  const decisionLabel = {
    HOLD: 'HOLD',
    EXIT: 'EXIT',
    SCALE_OUT: 'SCALE OUT',
    TIGHTEN_STOP: 'TIGHTEN',
    SKIP: 'SKIP',
  };

  const formatTime = (isoStr) => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr);
    const day = d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${day} ${time}`;
  };

  const formatPnl = (v) => {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '—';
    const n = Number(v);
    return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`;
  };

  const counts = summary?.counts || summary?.by_decision || {};

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      borderRadius: 12,
      padding: 20,
      border: '2px solid #8b5cf6',
      marginBottom: 20,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 17, color: '#8b5cf6' }}>
            🎯 Adaptive Position Manager
          </h3>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
            Timeline decisioni sulle posizioni aperte
          </div>
        </div>
        <div style={{
          padding: '4px 10px',
          borderRadius: 8,
          fontSize: 11,
          fontWeight: 800,
          background: status?.enabled !== false ? '#22c55e22' : '#ef444422',
          color: status?.enabled !== false ? '#22c55e' : '#ef4444',
          border: `1px solid ${status?.enabled !== false ? '#22c55e55' : '#ef444455'}`,
        }}>
          {status?.enabled !== false ? '✓ ENABLED' : '○ DISABLED'}
        </div>
      </div>

      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 10, marginBottom: 16 }}>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>TOTAL</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>{summary.total_decisions ?? 0}</div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Last {summary.days || 7} days</div>
          </div>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>ACTIONS</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#f97316' }}>{summary.actions_taken ?? 0}</div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Taken</div>
          </div>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>HOLD</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#22c55e' }}>{counts.HOLD || 0}</div>
          </div>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>SCALE</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#eab308' }}>{counts.SCALE_OUT || 0}</div>
          </div>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>EXIT</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#ef4444' }}>{counts.EXIT || 0}</div>
          </div>
          <div style={{ background: '#0f172a', borderRadius: 10, padding: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>TIGHTEN</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#f97316' }}>{counts.TIGHTEN_STOP || 0}</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        {['ALL', 'HOLD', 'SCALE_OUT', 'EXIT', 'TIGHTEN_STOP'].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 800,
              background: filter === f ? '#8b5cf6' : '#1e293b',
              color: filter === f ? 'white' : '#94a3b8',
            }}
          >
            {f === 'SCALE_OUT' ? 'SCALE OUT' : f === 'TIGHTEN_STOP' ? 'TIGHTEN' : f}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: '#64748b', padding: 20, textAlign: 'center' }}>Loading APM timeline…</div>
      ) : filteredHistory.length === 0 ? (
        <div style={{ color: '#64748b', padding: 20, textAlign: 'center' }}>
          Nessuna decisione APM in questo filtro. Al prossimo force-run / positions-tick compariranno ticker, decision e PnL.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto' }}>
          {filteredHistory.map((d, i) => {
            const color = decisionColor[d.decision] || '#64748b';
            const pnl = d.current_pnl_pct;
            const pnlColor = pnl == null ? '#64748b' : (pnl >= 0 ? '#22c55e' : '#ef4444');
            return (
              <div
                key={d.id || `${d.ticker}-${d.created_at}-${i}`}
                style={{
                  background: '#0f172a',
                  borderRadius: 10,
                  padding: 12,
                  border: '1px solid #1e293b',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color: 'white', fontSize: 14 }}>{d.ticker || '—'}</span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 700,
                      background: `${color}22`,
                      color,
                      border: `1px solid ${color}44`,
                    }}>
                      {decisionLabel[d.decision] || d.decision || '—'}
                    </span>
                    {d.action_taken && (
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: 4,
                        fontSize: 9,
                        fontWeight: 700,
                        background: '#f9731622',
                        color: '#f97316',
                      }}>
                        ACTION
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: pnlColor, fontWeight: 700, fontSize: 12 }}>
                      {formatPnl(pnl)}
                    </span>
                    <span style={{ color: '#64748b', fontSize: 10 }}>{formatTime(d.created_at)}</span>
                  </div>
                </div>

                {d.state_snapshot && (
                  <div style={{ display: 'flex', gap: 10, marginBottom: 6, flexWrap: 'wrap', fontSize: 10 }}>
                    {d.state_snapshot.regime && (
                      <span style={{ color: '#94a3b8' }}>
                        Regime: <span style={{ color: 'white' }}>{d.state_snapshot.regime}</span>
                      </span>
                    )}
                  </div>
                )}

                <div style={{ fontSize: 11, color: '#cbd5e1', fontStyle: 'italic', lineHeight: 1.5 }}>
                  💬 {d.reason || 'Nessuna reason salvata'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
