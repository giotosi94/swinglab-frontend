import React, { useEffect, useMemo, useState } from 'react';
import { fetchTradeHistory } from '../utils/api';

const BOOKS = ['MAX', 'ALPHA', 'TREND', 'SHORT', 'CRASH DEPLOY', 'N/D'];
const COLOR = {
  MAX: '#22d3ee',
  ALPHA: '#60a5fa',
  TREND: '#fbbf24',
  SHORT: '#f87171',
  'CRASH DEPLOY': '#fb923c',
  'N/D': '#94a3b8',
};

function avg(values) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function num(value, digits = 2) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}`;
}

function when(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value).slice(0, 10) : date.toLocaleDateString('it-IT');
}

export default function Book() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [book, setBook] = useState('MAX');

  useEffect(() => {
    let alive = true;
    fetchTradeHistory(300).then((data) => {
      if (alive && Array.isArray(data)) setTrades(data);
    }).catch(() => {}).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(BOOKS.map((name) => [name, []]));
    trades.forEach((trade) => {
      const name = BOOKS.includes(trade.strategy) ? trade.strategy : 'N/D';
      map[name].push(trade);
    });
    return map;
  }, [trades]);

  const rows = grouped[book] || [];
  const stats = useMemo(() => {
    return BOOKS.map((name) => {
      const items = grouped[name] || [];
      const rs = items.map((item) => Number(item.r_multiple)).filter(Number.isFinite);
      const wins = items.filter((item) => Number(item.pnl_pct) > 0).length;
      return {
        name,
        n: items.length,
        win: items.length ? (wins / items.length) * 100 : null,
        avgR: avg(rs),
        totalR: rs.length ? rs.reduce((sum, value) => sum + value, 0) : null,
      };
    });
  }, [grouped]);

  return (
    <div>
      <div style={{ color: '#f8fafc', fontSize: 22, fontWeight: 800 }}>Libro</div>
      <div style={{ color: '#64748b', fontSize: 13, margin: '4px 0 14px' }}>
        Operazioni chiuse per strategia. R è il risultato diviso il rischio fino allo stop. Senza stop resta vuoto.
      </div>

      {loading ? (
        <div style={{ color: '#64748b', padding: 24 }}>Caricamento…</div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 16 }}>
            {stats.map((item) => {
              const active = item.name === book;
              const color = COLOR[item.name];
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setBook(item.name)}
                  style={{
                    textAlign: 'left',
                    background: active ? '#111827' : '#0b1220',
                    border: `1px solid ${active ? color : '#1e293b'}`,
                    borderRadius: 12,
                    padding: 12,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ color, fontSize: 12, fontWeight: 800 }}>{item.name}</div>
                  <div style={{ color: '#e2e8f0', fontSize: 18, fontWeight: 750, marginTop: 6 }}>{item.n} trade</div>
                  <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 4 }}>
                    Win {item.win == null ? '—' : `${item.win.toFixed(0)}%`}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>
                    R medio {num(item.avgR)} · tot {num(item.totalR)}
                  </div>
                </button>
              );
            })}
          </div>

          {rows.length === 0 ? (
            <div style={{ color: '#64748b', padding: 20, background: '#0f172a', borderRadius: 12 }}>
              Nessuna chiusura in {book}.
            </div>
          ) : (
            <div style={{ overflowX: 'auto', border: '1px solid #1e293b', borderRadius: 12 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ color: '#64748b', textAlign: 'left' }}>
                    {['Data', 'Titolo', 'Entrata', 'Uscita', 'P&L', 'R'].map((label) => (
                      <th key={label} style={{ padding: '10px 12px', fontWeight: 600 }}>{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((trade) => {
                    const pnl = Number(trade.pnl_pct);
                    return (
                      <tr key={trade._id || `${trade.ticker}-${trade.date}`} style={{ borderTop: '1px solid #1e293b' }}>
                        <td style={{ padding: '10px 12px', color: '#94a3b8' }}>{when(trade.date)}</td>
                        <td style={{ padding: '10px 12px', color: '#f8fafc', fontWeight: 700 }}>{trade.ticker}</td>
                        <td style={{ padding: '10px 12px', color: '#cbd5e1' }}>{Number(trade.entry_price) ? `$${Number(trade.entry_price).toFixed(2)}` : '—'}</td>
                        <td style={{ padding: '10px 12px', color: '#cbd5e1' }}>{Number(trade.exit_price) ? `$${Number(trade.exit_price).toFixed(2)}` : '—'}</td>
                        <td style={{ padding: '10px 12px', color: pnl > 0 ? '#22c55e' : pnl < 0 ? '#f87171' : '#94a3b8' }}>{num(pnl, 2)}%</td>
                        <td style={{ padding: '10px 12px', color: '#e2e8f0' }}>{num(trade.r_multiple)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
