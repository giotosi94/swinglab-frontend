import React, { useEffect, useState } from 'react';
import { getScoreColor } from '../utils/helpers';
import { fetchNews } from '../utils/api';
import { API_URL } from '../utils/constants';
import TradingViewChart from './TradingViewChart';

const money = (input) => (input == null ? 'N/D' : `$${Number(input).toFixed(2)}`);

const text = (input, fallback = 'N/D') => {
  if (input == null) return fallback;
  if (typeof input === 'string' || typeof input === 'number') return input;
  if (typeof input === 'boolean') return input ? 'Si' : 'No';

  if (Array.isArray(input)) {
    const parts = input.map((item) => text(item, '')).filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : fallback;
  }

  if (typeof input === 'object') {
    const preferred =
      input.phase ??
      input.state ??
      input.status ??
      input.value ??
      input.current ??
      input.signal ??
      input.macd ??
      input.histogram;

    if (preferred != null && typeof preferred !== 'object') return preferred;

    const parts = Object.entries(input)
      .filter(([, item]) => item != null && typeof item !== 'object')
      .map(([key, item]) => `${key}: ${item}`);

    return parts.length > 0 ? parts.join(' · ') : fallback;
  }

  return String(input);
};

function Pill({ children, color = '#94a3b8' }) {
  return (
    <span
      style={{
        background: `${color}18`,
        color,
        border: `1px solid ${color}45`,
        borderRadius: 6,
        padding: '3px 7px',
        fontSize: 10,
        fontWeight: 700,
      }}
    >
      {children}
    </span>
  );
}

function Metric({ label, children, color = 'white' }) {
  return (
    <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 8, padding: 10 }}>
      <div style={{ color: '#64748b', fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
      <div style={{ color, fontWeight: 800, fontSize: 14, marginTop: 4 }}>{children}</div>
    </div>
  );
}

function Section({ title, children, accent = '#334155' }) {
  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid #1e293b',
        borderLeft: `3px solid ${accent}`,
        borderRadius: 10,
        padding: 14,
        marginBottom: 14,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}

export default function StockDetail({ stock, onBack, onBuy, livePrice, mlScore, trendData }) {
  const [buyQty, setBuyQty] = useState(1);
  const [buyLoading, setBuyLoading] = useState(false);
  const [newsData, setNewsData] = useState(null);
  const [structure, setStructure] = useState(null);
  const [technicalOpen, setTechnicalOpen] = useState(false);

  useEffect(() => {
    if (!stock?.ticker) return;

    fetchNews(stock.ticker)
      .then((data) => {
        if (data?.news) setNewsData(data);
      })
      .catch(() => {});

    let alive = true;
    fetch(`${API_URL}/api/assets/${stock.ticker}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (alive) setStructure(data?.max_strategy || null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [stock?.ticker]);

  const max = stock.max_strategy || {};
  const plan = max.entry_plan || {};
  const weekly = max.weekly_context || {};
  const daily = max.daily_confirmation || {};
  const execution = max.execution_4h || {};

  const phaseLabel = text(max.market_phase);
  const currentPrice = livePrice?.price ?? stock.price;
  const change = livePrice?.change_pct ?? stock.change_pct ?? 0;

  const planStatus = text(plan.status);
  const planColor =
    planStatus === 'ARMED'
      ? '#3b82f6'
      : planStatus === 'TRIGGERED'
      ? '#f97316'
      : planStatus === 'WAIT_RETEST'
      ? '#eab308'
      : planStatus === 'BLOCKED'
      ? '#ef4444'
      : '#64748b';

  const handleBuy = async () => {
    if (!onBuy || buyQty < 1) return;
    setBuyLoading(true);

    try {
      await onBuy(stock.ticker, buyQty);
    } finally {
      setBuyLoading(false);
    }
  };

  const patterns = Array.isArray(stock.candlestick_patterns) ? stock.candlestick_patterns : [];

  return (
    <div>
      <button
        onClick={onBack}
        style={{
          background: '#1e293b',
          color: 'white',
          border: '1px solid #334155',
          borderRadius: 7,
          padding: '7px 12px',
          cursor: 'pointer',
          marginBottom: 12,
        }}
      >
        Torna alle stock
      </button>

      <div style={{ background: '#0b1220', border: '1px solid #1e293b', borderRadius: 14, padding: 16, marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0 }}>{stock.ticker}</h2>
              <Pill>{text(stock.sector_code)}</Pill>
              <Pill color={stock.data_status === 'FRESH' ? '#22c55e' : '#ef4444'}>{text(stock.data_status)}</Pill>
              <Pill color="#8b5cf6">Max live OFF</Pill>
            </div>
            <div style={{ color: '#64748b', fontSize: 11, marginTop: 5 }}>
              {text(stock.name, 'Analisi multi-timeframe Weekly, Daily e 4H')}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 26, fontWeight: 900 }}>{money(currentPrice)}</div>
            <div style={{ color: change >= 0 ? '#22c55e' : '#ef4444', fontWeight: 700 }}>
              {change >= 0 ? '+' : ''}{Number(change).toFixed(2)}%
            </div>
          </div>

          {onBuy && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={buyQty}
                min={1}
                onChange={(event) => setBuyQty(Math.max(1, parseInt(event.target.value, 10) || 1))}
                style={{
                  width: 62,
                  background: '#0f172a',
                  color: 'white',
                  border: '1px solid #334155',
                  borderRadius: 7,
                  padding: 8,
                }}
              />
              <button
                onClick={handleBuy}
                disabled={buyLoading}
                style={{
                  background: '#22c55e',
                  color: 'white',
                  border: 'none',
                  borderRadius: 7,
                  padding: '9px 14px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {buyLoading ? 'Attendi' : `BUY ${stock.ticker}`}
              </button>
            </div>
          )}
        </div>
      </div>

      <Section title="Max Strategy v1.5.2" accent="#8b5cf6">
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 10 }}>
          <Pill color={planColor}>{planStatus}</Pill>
          <Pill color="#8b5cf6">Fase titolo: {phaseLabel}</Pill>
          <Pill color="#06b6d4">{text(plan.execution_mode)}</Pill>
          <Pill color={max.strategy_eligible ? '#22c55e' : '#64748b'}>
            {max.strategy_eligible ? 'Strategy eligible' : 'Non eligible'}
          </Pill>
          <Pill color={max.trade_ready ? '#22c55e' : '#eab308'}>
            {max.trade_ready ? 'Trade ready' : 'In attesa'}
          </Pill>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: 8 }}>
          <Metric label="Max score" color="#8b5cf6">{text(max.max_score)}</Metric>
          <Metric label="Trigger">{money(plan.trigger_price)}</Metric>
          <Metric label="Maximum entry">{money(plan.maximum_entry_price)}</Metric>
          <Metric label="Invalidazione" color="#ef4444">{money(plan.invalidation_price)}</Metric>
          <Metric label="Weekly">{text(weekly.structural_state ?? weekly.state)}</Metric>
          <Metric label="Daily">{daily.confirmed ? 'CONFERMATO' : text(daily.state, 'ATTESA')}</Metric>
          <Metric label="4H">
            {execution.available === false ? 'FALLBACK DAILY' : text(execution.state ?? plan.execution_mode)}
          </Metric>
          <Metric label="Ordine teorico">{text(plan.order_action, 'WAIT')}</Metric>
        </div>

        {Array.isArray(max.rejection_reasons) && max.rejection_reasons.length > 0 && (
          <div style={{ color: '#fca5a5', fontSize: 10, marginTop: 10 }}>
            Gate: {text(max.rejection_reasons)}
          </div>
        )}
      </Section>

      <Section title="Struttura Max" accent="#06b6d4">
        {(() => {
          const seq = structure?.decline_reversal || {};
          const steps = [
            ['Prezzo fermo', seq.stopped],
            ['Momentum', seq.momentum_change],
            ['Base volumi', seq.accumulation],
            ['Shift POC', seq.poc_shift],
            ['Candela rottura', seq.breakout_candle],
          ];
          const price = Number(livePrice?.price ?? stock.price ?? 0);
          const master = Number(seq.master_poc || 0);
          const above = master > 0 && price >= master;
          const chart = structure?.chart_structure || {};
          const tree = chart.volume_tree || {};
          const compression = chart.compression || {};
          const pattern = chart.head_shoulders || {};
          return (
            <>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 10 }}>
                {steps.map(([label, on]) => (
                  <Pill key={label} color={on ? '#22c55e' : '#64748b'}>
                    {on ? '✓' : '·'} {label}
                  </Pill>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: 8 }}>
                <Metric label="POC maestro" color="#06b6d4">{master ? money(master) : 'N/D'}</Metric>
                <Metric label="Prezzo vs maestro" color={above ? '#22c55e' : '#eab308'}>
                  {master ? (above ? 'Sopra' : 'Sotto') : 'N/D'}
                </Metric>
                <Metric label="POC prima">{seq.poc_before ? money(seq.poc_before) : 'N/D'}</Metric>
                <Metric label="POC adesso">{seq.poc_now ? money(seq.poc_now) : 'N/D'}</Metric>
                <Metric label="Massimo discesa">{seq.peak ? money(seq.peak) : 'N/D'}</Metric>
                <Metric label="Minimo discesa">{seq.trough ? money(seq.trough) : 'N/D'}</Metric>
                <Metric label="Drawdown">{seq.drawdown_pct != null ? `${seq.drawdown_pct}%` : 'N/D'}</Metric>
                <Metric label="Alberello">{text(tree.side, 'N/D')}</Metric>
                <Metric label="Compressione">{text(compression.state, 'N/D')}</Metric>
                <Metric label="Testa e spalle">{text(pattern.pattern, 'Nessuno')}</Metric>
              </div>
              {Array.isArray(seq.missing) && seq.missing.length > 0 && (
                <div style={{ color: '#fcd34d', fontSize: 11, marginTop: 10 }}>
                  Manca: {seq.missing.join(', ')}
                </div>
              )}
              {!structure && (
                <div style={{ color: '#64748b', fontSize: 11, marginTop: 8 }}>Carico la struttura…</div>
              )}
            </>
          );
        })()}
      </Section>

      <div style={{ marginBottom: 14 }}>
        <TradingViewChart ticker={stock.ticker} height={580} theme="dark" />
      </div>

      <Section title="Sintesi tecnica" accent="#3b82f6">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
          <Metric label="Setup score" color={getScoreColor(stock.setup_score)}>{text(stock.setup_score)}</Metric>
          <Metric label="RSI">{stock.rsi != null ? Number(stock.rsi).toFixed(1) : 'N/D'}</Metric>
          <Metric label="POC">{money(stock.poc_price)}</Metric>
          <Metric label="Value Area High">{money(stock.value_area_high)}</Metric>
          <Metric label="Value Area Low">{money(stock.value_area_low)}</Metric>
          <Metric label="Relative Volume">
            {stock.relative_volume != null ? `${Number(stock.relative_volume).toFixed(1)}x` : 'N/D'}
          </Metric>
          <Metric label="52w High">{money(stock.high_52w)}</Metric>
          <Metric label="52w Low">{money(stock.low_52w)}</Metric>
        </div>
      </Section>

      <Section title="Modelli e segnali" accent="#06b6d4">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
          <div style={{ background: '#111827', borderRadius: 8, padding: 12 }}>
            <div style={{ color: '#94a3b8', fontSize: 10 }}>ML WIN/LOSS</div>
            <div style={{ fontSize: 20, fontWeight: 900, marginTop: 5 }}>
              {mlScore?.ml_score != null ? `${mlScore.ml_score}%` : 'N/D'}
            </div>
            <div style={{ color: '#64748b', fontSize: 10 }}>
              {text(mlScore?.prediction, 'Informativo, non veto Max')}
            </div>
          </div>

          <div style={{ background: '#111827', borderRadius: 8, padding: 12 }}>
            <div style={{ color: '#94a3b8', fontSize: 10 }}>TREND 5 GIORNI</div>
            <div style={{ fontSize: 20, fontWeight: 900, marginTop: 5 }}>{text(trendData?.prediction)}</div>
            <div style={{ color: '#64748b', fontSize: 10 }}>
              Confidenza {trendData?.confidence != null ? `${trendData.confidence}%` : 'N/D'}
            </div>
          </div>

          <div style={{ background: '#111827', borderRadius: 8, padding: 12 }}>
            <div style={{ color: '#94a3b8', fontSize: 10 }}>WYCKOFF E ACCUMULO</div>
            <div style={{ fontSize: 16, fontWeight: 900, marginTop: 5 }}>{text(stock.wyckoff?.phase)}</div>
            <div style={{ color: '#64748b', fontSize: 10 }}>
              Accumulation score {text(stock.accumulation?.score)}
            </div>
          </div>
        </div>
      </Section>

      <Section title="Approfondimenti legacy" accent="#475569">
        <button
          onClick={() => setTechnicalOpen(!technicalOpen)}
          style={{
            background: '#1e293b',
            color: 'white',
            border: '1px solid #334155',
            borderRadius: 7,
            padding: '7px 10px',
            cursor: 'pointer',
          }}
        >
          {technicalOpen ? 'Nascondi dettagli' : 'Mostra EMA, MACD, pattern e analisi AI'}
        </button>

        {technicalOpen && (
          <div style={{ marginTop: 12, color: '#94a3b8', fontSize: 11, lineHeight: 1.65 }}>
            <div>
              EMA 10 / 20 / 50: {text(stock.ema10)} · {text(stock.ema20)} · {text(stock.ema50)}
            </div>
            <div>
              MACD: {text(stock.macd)} · Segnale: {text(stock.macd_signal)}
            </div>
            <div>
              Pattern: {patterns.length > 0 ? patterns.map((pattern) => text(pattern?.name, '')).filter(Boolean).join(', ') : 'Nessuno'}
            </div>
            {stock.llm_analysis && (
              <div style={{ marginTop: 8, padding: 10, background: '#111827', borderRadius: 7 }}>
                {text(stock.llm_analysis)}
              </div>
            )}
          </div>
        )}
      </Section>

      {newsData?.news?.length > 0 && (
        <Section title={`News (${newsData.news_count || newsData.news.length})`} accent="#06b6d4">
          {newsData.sentiment && (
            <div style={{ color: '#94a3b8', fontSize: 11, lineHeight: 1.55, marginBottom: 10 }}>
              {text(newsData.sentiment)}
            </div>
          )}

          {newsData.news.slice(0, 5).map((news, index) => (
            <button
              key={`${news.url || 'news'}-${index}`}
              onClick={() => window.open(news.url, '_blank', 'noopener,noreferrer')}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                background: '#111827',
                color: '#60a5fa',
                border: 'none',
                borderRadius: 7,
                padding: 9,
                marginBottom: 6,
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700 }}>{text(news.headline, 'Notizia')}</div>
              <div style={{ fontSize: 9, color: '#64748b', marginTop: 3 }}>{text(news.source, '')}</div>
            </button>
          ))}
        </Section>
      )}
    </div>
  );
}
