import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { fetchBenchmark, fetchEquitySnapshots } from '../utils/api';
import PositionsUnified from './PositionsUnified';
import { C, Card, Metric, PageHeader } from './ui';

export default function Alpaca({
  alpacaData, equityPeriods, selectedPeriod, setSelectedPeriod, assets,
}) {
  const [spyData, setSpyData] = useState(null);
  const [showBenchmark, setShowBenchmark] = useState(true);
  const [localEquity, setLocalEquity] = useState(null);


  const liveEquity = Number(alpacaData?.equity || 0);
  const dayMove = alpacaData?.daily_pnl != null && liveEquity > 0
    ? {
        pnl: Math.round(Number(alpacaData.daily_pnl) * 100) / 100,
        pnl_pct: Math.round(Number(alpacaData.daily_pnl_pct) * 100) / 100,
        base: liveEquity - Number(alpacaData.daily_pnl),
      }
    : null;

  // Period P&L. 1D is Alpaca's own day: equity now versus yesterday's close.
  const getPeriodPnL = () => {
    if (selectedPeriod === '1D' && dayMove) return { pnl: dayMove.pnl, pnl_pct: dayMove.pnl_pct };
    const data = equityPeriods[selectedPeriod];
    if (!data || data.length < 2) return { pnl: 0, pnl_pct: 0 };
    const s = data[0]?.equity || 0;
    const e = data[data.length - 1]?.equity || 0;
    const pnl = e - s;
    const pnl_pct = s > 0 ? (pnl / s) * 100 : 0;
    return {
      pnl: Math.round(pnl * 100) / 100,
      pnl_pct: Math.round(pnl_pct * 100) / 100,
    };
  };

  const periodPnL = getPeriodPnL();

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetchEquitySnapshots(24);
        if (alive && res && Array.isArray(res.points) && res.points.length >= 1) {
          setLocalEquity(res.points);
        }
      } catch {}
    }
    load();
    const id = setInterval(load, 60000);
    return () => { alive = false; clearInterval(id); };
  }, []);


  // Order status color
  const getStatusColor = (status) =>
    ({
      filled: '#22c55e',
      new: '#eab308',
      pending_new: '#eab308',
      partially_filled: '#f97316',
      cancelled: '#475569',
      expired: '#475569',
      rejected: '#ef4444',
    }[status] || '#64748b');


  if (!alpacaData) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
        Connecting to Alpaca...
      </div>
    );
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Alpaca" />
      {/* ===== Summary Cards ===== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
          marginBottom: 20,
        }}
      >
        {[
          { l: 'Equity', v: `$${alpacaData.equity?.toLocaleString()}` },
          { l: 'Cash', v: `$${alpacaData.cash?.toLocaleString()}` },
          { l: 'Buying Power', v: `$${alpacaData.buying_power?.toLocaleString()}` },
          {
            l: `${selectedPeriod} P&L`,
            v: `${periodPnL.pnl >= 0 ? '+' : ''}$${periodPnL.pnl.toLocaleString()}`,
            c: periodPnL.pnl >= 0 ? '#22c55e' : '#ef4444',
          },
          {
            l: `${selectedPeriod} %`,
            v: `${periodPnL.pnl_pct >= 0 ? '+' : ''}${periodPnL.pnl_pct}%`,
            c: periodPnL.pnl_pct >= 0 ? '#22c55e' : '#ef4444',
          },
        ].map((m) => (
          <Metric key={m.l} label={m.l} value={m.v} color={m.c || C.text} />
        ))}
      </div>


      {/* ========== EQUITY + BENCHMARK CHART ========== */}
      {Object.keys(equityPeriods).length > 0 && (
        <Card style={{ marginBottom: 20 }}>
          {/* Period selector + benchmark toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {['1D', '1W', '1M', '3M', '6M', '1Y', 'YTD'].filter(p => equityPeriods[p]).map((p) => (
                <button key={p} onClick={() => setSelectedPeriod(p)} style={{
                  padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  fontSize: 11, fontWeight: 600,
                  background: selectedPeriod === p ? '#3b82f6' : '#1e293b',
                  color: selectedPeriod === p ? 'white' : '#64748b',
                }}>
                  {p}
                </button>
              ))}
            </div>
            {spyData && (
              <button onClick={() => setShowBenchmark(!showBenchmark)} style={{
                padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                fontSize: 10, fontWeight: 600,
                background: showBenchmark ? '#64748b20' : '#1e293b',
                color: showBenchmark ? '#94a3b8' : '#475569',
              }}>
                {showBenchmark ? '📊 Hide SPY' : '📊 Show SPY'}
              </button>
            )}
          </div>

          {/* Performance Summary */}
          {(() => {
            if (selectedPeriod === '1D' && dayMove) {
              const pnl = dayMove.pnl;
              const pnlPct = dayMove.pnl_pct;
              const spyReturn = spyData?.total_return || 0;
              const alpha = pnlPct - spyReturn;
              const eqColor = pnl >= 0 ? '#22c55e' : '#ef4444';
              return (
                <div style={{ display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: 10, color: '#64748b' }}>SwingLab · chiusura di ieri</span>
                    <div style={{ fontSize: 18, fontWeight: 800, color: eqColor }}>
                      {pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%
                    </div>
                    <span style={{ fontSize: 11, color: eqColor }}>
                      {pnl >= 0 ? '+' : ''}${pnl.toFixed(0)}
                    </span>
                  </div>
                  {spyData && showBenchmark && (
                    <div>
                      <span style={{ fontSize: 10, color: '#64748b' }}>SPY</span>
                      <div style={{ fontSize: 14, fontWeight: 600, color: spyReturn >= 0 ? '#22c55e80' : '#ef444480' }}>
                        {spyReturn >= 0 ? '+' : ''}{spyReturn.toFixed(2)}%
                      </div>
                    </div>
                  )}
                  {spyData && showBenchmark && (
                    <div style={{
                      padding: '4px 10px', borderRadius: 8,
                      background: alpha >= 0 ? '#22c55e20' : '#ef444420',
                      border: `1px solid ${alpha >= 0 ? '#22c55e40' : '#ef444440'}`,
                    }}>
                      <span style={{ fontSize: 10, color: '#64748b' }}>Alpha</span>
                      <div style={{ fontSize: 16, fontWeight: 800, color: alpha >= 0 ? '#22c55e' : '#ef4444' }}>
                        {alpha >= 0 ? '+' : ''}{alpha.toFixed(2)}%
                      </div>
                    </div>
                  )}
                </div>
              );
            }
            const data = equityPeriods[selectedPeriod] || [];
            if (data.length < 2) return null;
            const startEq = data[0]?.equity || 0;
            const endEq = data[data.length - 1]?.equity || 0;
            const pnl = endEq - startEq;
            const pnlPct = startEq > 0 ? (pnl / startEq) * 100 : 0;
            const spyReturn = spyData?.total_return || 0;
            const alpha = pnlPct - spyReturn;
            const eqColor = pnl >= 0 ? '#22c55e' : '#ef4444';

            return (
              <div style={{ display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: 10, color: '#64748b' }}>SwingLab</span>
                  <div style={{ fontSize: 18, fontWeight: 800, color: eqColor }}>
                    {pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%
                  </div>
                  <span style={{ fontSize: 11, color: eqColor }}>
                    {pnl >= 0 ? '+' : ''}${pnl.toFixed(0)}
                  </span>
                </div>
                {spyData && showBenchmark && (
                  <div>
                    <span style={{ fontSize: 10, color: '#64748b' }}>SPY</span>
                    <div style={{ fontSize: 14, fontWeight: 600, color: spyReturn >= 0 ? '#22c55e80' : '#ef444480' }}>
                      {spyReturn >= 0 ? '+' : ''}{spyReturn.toFixed(2)}%
                    </div>
                  </div>
                )}
                {spyData && showBenchmark && (
                  <div style={{
                    padding: '4px 10px', borderRadius: 8,
                    background: alpha >= 0 ? '#22c55e20' : '#ef444420',
                    border: `1px solid ${alpha >= 0 ? '#22c55e40' : '#ef444440'}`,
                  }}>
                    <span style={{ fontSize: 10, color: '#64748b' }}>Alpha</span>
                    <div style={{
                      fontSize: 16, fontWeight: 800,
                      color: alpha >= 0 ? '#22c55e' : '#ef4444',
                    }}>
                      {alpha >= 0 ? '+' : ''}{alpha.toFixed(2)}%
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Chart with benchmark */}
          {equityPeriods[selectedPeriod] && (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={(() => {
                const history = equityPeriods[selectedPeriod] || [];
                if (selectedPeriod === '1D' && dayMove && dayMove.base > 0) {
                  const start = Number(history[0]?.date || 0);
                  const rows = [];
                  history.forEach((point) => {
                    rows.push({
                      date: Number(point.date),
                      swinglab: parseFloat((((point.equity - dayMove.base) / dayMove.base) * 100).toFixed(2)),
                    });
                  });
                  (localEquity || []).forEach((point) => {
                    const stamp = Number(point.date);
                    if (start && stamp < start) return;
                    rows.push({
                      date: stamp,
                      swinglab: parseFloat((((point.equity - dayMove.base) / dayMove.base) * 100).toFixed(2)),
                    });
                  });
                  rows.push({ date: Math.floor(Date.now() / 1000), swinglab: dayMove.pnl_pct });
                  rows.sort((a, b) => a.date - b.date);
                  return rows;
                }
                const eqData = history;
                if (!eqData.length) return [];
                const startEq = eqData[0]?.equity || 100000;
                const spyByDate = {};
                if (spyData?.points && showBenchmark) {
                  const spyStart = spyData.points[0]?.price || 1;
                  spyData.points.forEach(p => {
                    spyByDate[p.date] = parseFloat(((p.price - spyStart) / spyStart * 100).toFixed(2));
                  });
                }
                return eqData.map(point => ({
                  date: point.date,
                  swinglab: parseFloat(((point.equity - startEq) / startEq * 100).toFixed(2)),
                  spy: spyByDate[point.date] ?? null,
                }));
              })()}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd"
                  tickFormatter={(val) => {
                    const num = Number(val);
                    if (num > 1000000000) return new Date(num * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return val;
                  }}
                />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} domain={['auto', 'auto']}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 11 }}
                  labelFormatter={(val) => {
                    const num = Number(val);
                    if (num > 1000000000) return new Date(num * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return val;
                  }}
                  formatter={(value, name) => {
                    if (name === 'swinglab') return [`${value}%`, 'SwingLab'];
                    if (name === 'spy') return [`${value}%`, 'SPY'];
                    return [value, name];
                  }}
                />
                <ReferenceLine y={0} stroke="#334155" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="swinglab" stroke={periodPnL.pnl >= 0 ? '#22c55e' : '#ef4444'}
                  fill={periodPnL.pnl >= 0 ? '#22c55e' : '#ef4444'} fillOpacity={0.1} strokeWidth={2} name="swinglab" />
                {showBenchmark && spyData && (
                  <Area type="monotone" dataKey="spy" stroke="#64748b" fill="none"
                    strokeWidth={1.5} strokeDasharray="4 4" name="spy" connectNulls={true} />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}

          {/* Legend */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
            <span style={{ fontSize: 10, color: periodPnL.pnl >= 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
              ━━ SwingLab
            </span>
            {showBenchmark && spyData && (
              <span style={{ fontSize: 10, color: '#64748b', fontWeight: 600 }}>
                ┅┅ SPY Benchmark
              </span>
            )}
          </div>
        </Card>
      )}

      {/* ===== v4.6 Unified Positions with Adaptive Targets ===== */}
      <PositionsUnified alpacaData={alpacaData} assets={assets} />
      
      {/* ===== Portfolio Summary ===== */}
      {alpacaData.positions?.length > 0 && (
        <Card style={{ marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Portfolio Summary</h3>
          {(() => {
            const positions = alpacaData.positions || [];
            const totalInvested = positions.reduce((s, p) => s + (p.entry_price * p.qty), 0);
            const totalValue = positions.reduce((s, p) => s + (p.current_price * p.qty), 0);
            const totalPnl = positions.reduce((s, p) => s + (p.pnl || 0), 0);
            const totalPnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;
            const winners = positions.filter(p => p.pnl_pct >= 0).length;
            const losers = positions.filter(p => p.pnl_pct < 0).length;

            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
                {[
                  { l: 'Invested', v: `$${totalInvested.toLocaleString(undefined, {maximumFractionDigits: 0})}` },
                  { l: 'Current Value', v: `$${totalValue.toLocaleString(undefined, {maximumFractionDigits: 0})}` },
                  { l: 'Unrealized P&L', v: `${totalPnl >= 0 ? '+' : ''}$${totalPnl.toFixed(0)}`, c: totalPnl >= 0 ? '#22c55e' : '#ef4444' },
                  { l: 'Unrealized %', v: `${totalPnlPct >= 0 ? '+' : ''}${totalPnlPct.toFixed(2)}%`, c: totalPnlPct >= 0 ? '#22c55e' : '#ef4444' },
                  { l: 'Winners', v: `${winners} 🟢`, c: '#22c55e' },
                  { l: 'Losers', v: `${losers} 🔴`, c: '#ef4444' },
                ].map(m => (
                  <Metric key={m.l} label={m.l} value={m.v} color={m.c || C.text} />
                ))}
              </div>
            );
          })()}
        </Card>
      )}

      {/* ===== Orders (ALL including bracket legs) ===== */}
      {alpacaData.orders?.length > 0 && (
        <div>
          <h3>Orders</h3>
          {alpacaData.orders
            .filter((o) => o.status !== 'canceled' && o.status !== 'cancelled')
            .slice(0, 20).map((o) => {
            const sc = getStatusColor(o.status);
            return (
              <div key={o.id} style={{ marginBottom: 8 }}>
                {/* Main order */}
                <div
                  style={{
                    background: '#0f172a',
                    borderRadius: 6,
                    padding: 10,
                    border: '1px solid #1e293b',
                    fontSize: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <span
                      style={{
                        color: o.side === 'buy' ? '#22c55e' : '#ef4444',
                        fontWeight: 600,
                      }}
                    >
                      {o.side?.toUpperCase()}
                    </span>{' '}
                    <span style={{ fontWeight: 600 }}>{o.symbol}</span>{' '}
                    <span style={{ color: '#64748b' }}>
                      {o.notional ? `$${o.notional}` : `x${o.qty}`}
                    </span>
                    {(o.filled_avg_price || o.limit_price) && (
                      <span style={{ color: '#94a3b8', marginLeft: 6 }}>
                        @ ${o.filled_avg_price || o.limit_price}
                      </span>
                    )}
                    {o.legs && (
                      <span
                        style={{
                          marginLeft: 8,
                          background: '#3b82f620',
                          color: '#3b82f6',
                          padding: '1px 6px',
                          borderRadius: 4,
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        BRACKET
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span
                      style={{
                        background: sc + '20',
                        color: sc,
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 10,
                        fontWeight: 600,
                      }}
                    >
                      {o.status}
                    </span>
                    <span style={{ color: '#475569', fontSize: 10 }}>{o.type}</span>
                    {o.created_at && (
                      <span style={{ color: '#475569', fontSize: 10 }}>
                        {new Date(o.created_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bracket Legs (retrocompat) */}
                {o.legs &&
                  o.legs.map((leg, li) => {
                    const lsc = getStatusColor(leg.status);
                    const isTP =
                      leg.type === 'limit' ||
                      leg.order_class === 'take_profit' ||
                      leg.limit_price;
                    const label = isTP ? 'TP' : 'SL';
                    const labelColor = label === 'TP' ? '#22c55e' : '#ef4444';
                    const price =
                      leg.limit_price || leg.stop_price || leg.filled_avg_price || '—';
                    return (
                      <div
                        key={leg.id || li}
                        style={{
                          background: '#1e293b',
                          borderRadius: 4,
                          padding: '6px 10px 6px 24px',
                          marginTop: 2,
                          fontSize: 11,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderLeft: `3px solid ${labelColor}`,
                        }}
                      >
                        <div>
                          <span
                            style={{
                              color: labelColor,
                              fontWeight: 700,
                              marginRight: 6,
                            }}
                          >
                            {label}
                          </span>
                          <span style={{ color: '#94a3b8' }}>
                            {leg.side?.toUpperCase()} {leg.symbol || o.symbol} @ ${price}
                          </span>
                        </div>
                        <span
                          style={{
                            background: lsc + '20',
                            color: lsc,
                            padding: '1px 6px',
                            borderRadius: 4,
                            fontSize: 9,
                            fontWeight: 600,
                          }}
                        >
                          {leg.status}
                        </span>
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
