import React, { useEffect, useState } from 'react';
import PositionsUnified from './PositionsUnified';
import { fetchBenchmark } from '../utils/api';

function money(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `$${n.toLocaleString('it-IT', { maximumFractionDigits: 0 })}`;
}

function signed(value, digits = 1) {
  const n = Number(value);
  if (value == null || !Number.isFinite(n)) return '—';
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`;
}

function Stat({ label, value, color }) {
  return (
    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: '14px 16px' }}>
      <div style={{ color: '#64748b', fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ color: color || '#f8fafc', fontSize: 22, fontWeight: 750, marginTop: 6 }}>{value}</div>
    </div>
  );
}

export default function Desk({
  alpacaData = {},
  equityPeriods = {},
  assets = [],
  livePrices = {},
  marketData = {},
  onLoadFullStock,
  setSelectedStock,
  setView,
}) {
  const [spy, setSpy] = useState(null);
  const series = equityPeriods['1M'] || equityPeriods['1W'] || [];
  const start = Number(series[0]?.equity || 0);
  const end = Number(series[series.length - 1]?.equity || alpacaData.equity || 0);
  const bookPct = start > 0 ? ((end - start) / start) * 100 : null;
  const spyPct = Number(spy?.total_return);
  const alpha = bookPct != null && Number.isFinite(spyPct) ? bookPct - spyPct : null;
  const regime = marketData.market_regime || marketData.regime || marketData.regime_detail || '';

  useEffect(() => {
    let alive = true;
    fetchBenchmark('1M').then((data) => {
      if (alive && data && !data.error) setSpy(data);
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: '#f8fafc', fontSize: 22, fontWeight: 800 }}>Desk</div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
            Capitale, confronto con SPY, posizioni aperte.
            {regime ? ` Regime ${regime}.` : ''}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16 }}>
        <Stat label="Equity" value={money(alpacaData.equity)} />
        <Stat label="Cash" value={money(alpacaData.cash)} />
        <Stat label="1 mese" value={signed(bookPct)} color={bookPct == null ? '#f8fafc' : bookPct >= 0 ? '#22c55e' : '#f87171'} />
        <Stat label="SPY 1 mese" value={signed(spyPct)} color={!Number.isFinite(spyPct) ? '#f8fafc' : spyPct >= 0 ? '#86efac' : '#fca5a5'} />
        <Stat label="Vs SPY" value={signed(alpha)} color={alpha == null ? '#f8fafc' : alpha >= 0 ? '#22d3ee' : '#f87171'} />
      </div>

      <PositionsUnified
        alpacaData={alpacaData}
        assets={assets}
        livePrices={livePrices}
        onLoadFullStock={onLoadFullStock}
        setSelectedStock={setSelectedStock}
        setView={setView}
      />
    </div>
  );
}
