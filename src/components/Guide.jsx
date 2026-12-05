import React, { useState } from 'react';

/* SwingLab Guide v5.2 — visual system map with SVG connectors */

const C = {
  card: '#0b1220',
  card2: '#0f172a',
  border: '#1e293b',
  text: '#f1f5f9',
  muted: '#94a3b8',
  dim: '#64748b',
  cyan: '#22d3ee',
  blue: '#3b82f6',
  green: '#22c55e',
  amber: '#f59e0b',
  red: '#ef4444',
  purple: '#a78bfa',
  pink: '#ec4899',
  gold: '#eab308',
};

const badgeColor = {
  LIVE: C.green, SHADOW: C.amber, GATED: C.purple, BACKTEST: '#818cf8',
  RISK: C.red, NEW: C.cyan, OFF: C.dim,
};

function Badge({ kind }) {
  const color = badgeColor[kind] || C.dim;
  return (
    <span style={{
      fontSize: 9, fontWeight: 800, letterSpacing: 0.4, padding: '2px 8px',
      borderRadius: 999, color, background: `${color}20`, border: `1px solid ${color}55`,
    }}>{kind}</span>
  );
}

function Pill({ children, color = C.cyan }) {
  return (
    <span style={{
      display: 'inline-block', fontSize: 10.5, fontWeight: 600, color,
      background: `${color}14`, border: `1px solid ${color}33`, borderRadius: 6,
      padding: '3px 8px', margin: 2,
    }}>{children}</span>
  );
}

function Section({ title, subtitle, color = C.blue, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 18,
      marginBottom: 16, overflow: 'hidden',
      boxShadow: '0 0 0 1px rgba(255,255,255,0.02), 0 12px 40px rgba(0,0,0,0.25)',
    }}>
      <button type="button" onClick={() => setOpen((v) => !v)} style={{
        width: '100%', textAlign: 'left', background: 'transparent', border: 'none',
        cursor: 'pointer', padding: '16px 18px', display: 'flex', alignItems: 'center',
        gap: 12, borderBottom: open ? `1px solid ${C.border}` : 'none',
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: 99, background: color,
          boxShadow: `0 0 12px ${color}`, flexShrink: 0,
        }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: C.text, fontWeight: 800, fontSize: 15 }}>{title}</div>
          {subtitle && <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>{subtitle}</div>}
        </div>
        <span style={{ color: C.dim, fontSize: 11 }}>{open ? 'chiudi' : 'apri'}</span>
      </button>
      {open && <div style={{ padding: '8px 16px 20px' }}>{children}</div>}
    </section>
  );
}

/* ─── SVG vertical connector pipeline ─── */
function PipelineDiagram() {
  const steps = [
    { label: 'Alpaca', sub: 'equity · positions', color: C.cyan, badge: 'LIVE' },
    { label: 'Macro', sub: 'regime · exposure', color: C.blue, badge: 'LIVE' },
    { label: 'Alpha', sub: 'confluence · channels', color: C.green, badge: 'LIVE' },
    { label: 'Risk', sub: 'DPS · Kelly · limits', color: C.red, badge: 'RISK' },
    { label: 'APM', sub: 'stops · scale-out', color: C.amber, badge: 'LIVE' },
    { label: 'Executor', sub: 'orders · reconcile', color: C.pink, badge: 'LIVE' },
    { label: 'Desk Brief', sub: 'LLM · Telegram', color: C.purple, badge: 'LIVE' },
  ];
  const h = 72;
  const totalH = steps.length * h + 20;
  const cx = 28;

  return (
    <div style={{ position: 'relative', paddingLeft: 4 }}>
      <svg width="56" height={totalH} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <linearGradient id="pipeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.cyan} />
            <stop offset="50%" stopColor={C.blue} />
            <stop offset="100%" stopColor={C.purple} />
          </linearGradient>
        </defs>
        <line x1={cx} y1={24} x2={cx} y2={totalH - 40} stroke="url(#pipeGrad)" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        {steps.map((_, i) => (
          <circle key={i} cx={cx} cy={28 + i * h} r="7" fill={steps[i].color} stroke="#0b1220" strokeWidth="3">
            <title>{steps[i].label}</title>
          </circle>
        ))}
      </svg>
      <div style={{ marginLeft: 52 }}>
        {steps.map((s) => (
          <div key={s.label} style={{
            height: h - 8, marginBottom: 8, background: C.card2,
            border: `1px solid ${C.border}`, borderRadius: 14,
            padding: '12px 14px', display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', gap: 10,
            boxShadow: `inset 3px 0 0 ${s.color}`,
          }}>
            <div>
              <div style={{ color: s.color, fontWeight: 800, fontSize: 14 }}>{s.label}</div>
              <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>{s.sub}</div>
            </div>
            <Badge kind={s.badge} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Architecture cards with SVG arrows ─── */
function StackDiagram() {
  const layers = [
    { title: 'Frontend', color: C.cyan, items: ['React · Vercel', 'Dashboard · Stocks · Agents', 'Guide · Settings'] },
    { title: 'API Backend', color: C.blue, items: ['FastAPI · Render', 'Orchestrator', '5 agents'] },
    { title: 'State + Broker', color: C.green, items: ['MongoDB features', 'Alpaca Paper', '23/5 sessions'] },
    { title: 'Intelligence', color: C.purple, items: ['Gemini → Groq → Cerebras', 'ML setup/trend', 'Telegram'] },
  ];
  return (
    <div>
      {layers.map((L, i) => (
        <div key={L.title}>
          <div style={{
            background: `linear-gradient(135deg, ${L.color}18, ${C.card2})`,
            border: `1px solid ${L.color}44`, borderRadius: 16, padding: 14,
            boxShadow: `0 0 24px ${L.color}12`,
          }}>
            <div style={{ color: L.color, fontWeight: 900, fontSize: 13, marginBottom: 8 }}>{L.title}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {L.items.map((x) => <Pill key={x} color={L.color}>{x}</Pill>)}
            </div>
          </div>
          {i < layers.length - 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2px 0' }}>
              <svg width="24" height="28" viewBox="0 0 24 28">
                <path d="M12 2 L12 20" stroke={L.color} strokeWidth="2" opacity="0.6" />
                <path d="M6 16 L12 24 L18 16" fill="none" stroke={L.color} strokeWidth="2" strokeLinejoin="round" opacity="0.8" />
              </svg>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Risk decision graph ─── */
function RiskDiagram() {
  const rejects = [
    'Loss limit stopped',
    'Already open',
    'Max positions',
    'Sector full',
    'No channel slot',
    'R/R too low',
    'Size < min notional',
    'Metals sleeve full',
    'No cash',
  ];
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{
        background: `linear-gradient(135deg, ${C.green}22, ${C.card2})`,
        border: `1px solid ${C.green}55`, borderRadius: 16, padding: 14, textAlign: 'center',
      }}>
        <div style={{ color: C.green, fontWeight: 900, fontSize: 13 }}>CANDIDATO</div>
        <div style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>da Alpha / Max / Trend</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg width="20" height="24" viewBox="0 0 20 24">
          <path d="M10 0 L10 16" stroke={C.dim} strokeWidth="2" />
          <path d="M4 12 L10 20 L16 12" fill="none" stroke={C.dim} strokeWidth="2" />
        </svg>
      </div>

      <div style={{
        background: C.card2, border: `1px solid ${C.red}44`, borderRadius: 16, padding: 14,
      }}>
        <div style={{ color: C.red, fontWeight: 900, fontSize: 12, marginBottom: 10, textAlign: 'center' }}>
          RISK GATE — reject se
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          {rejects.map((r) => (
            <span key={r} style={{
              fontSize: 10.5, fontWeight: 600, color: C.red, background: `${C.red}14`,
              border: `1px solid ${C.red}33`, borderRadius: 8, padding: '5px 9px',
            }}>{r}</span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg width="20" height="24" viewBox="0 0 20 24">
          <path d="M10 0 L10 16" stroke={C.green} strokeWidth="2" />
          <path d="M4 12 L10 20 L16 12" fill="none" stroke={C.green} strokeWidth="2" />
        </svg>
      </div>

      <div style={{
        background: `linear-gradient(135deg, ${C.green}18, ${C.card2})`,
        border: `1px solid ${C.green}55`, borderRadius: 16, padding: 14, textAlign: 'center',
        boxShadow: `0 0 30px ${C.green}15`,
      }}>
        <div style={{ color: C.green, fontWeight: 900, fontSize: 13 }}>APPROVED → EXECUTOR</div>
        <div style={{ color: C.muted, fontSize: 11, marginTop: 6, fontFamily: 'ui-monospace, monospace' }}>
          size ≈ equity × % × regime × loss × DPS × Kelly
        </div>
      </div>
    </div>
  );
}

/* ─── Alpha factor visual bars ─── */
function FactorBar({ name, max, pct, rule }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ color: C.text, fontWeight: 700, fontSize: 12 }}>{name}</span>
        <span style={{ color: C.amber, fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>{max}</span>
      </div>
      <div style={{ height: 6, background: '#1e293b', borderRadius: 99, overflow: 'hidden', marginBottom: 4 }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: 99,
          background: `linear-gradient(90deg, ${C.cyan}, ${C.blue})`,
        }} />
      </div>
      <div style={{ color: C.muted, fontSize: 11, lineHeight: 1.45 }}>{rule}</div>
    </div>
  );
}

export default function Guide() {
  return (
    <div style={{ maxWidth: 880, margin: '0 auto', paddingBottom: 32 }}>
      {/* HERO */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(145deg, #0f172a 0%, #1e1b4b 42%, #0b1220 100%)',
        border: '1px solid #6d28d9', borderRadius: 22, padding: 24, marginBottom: 16,
      }}>
        <div style={{
          position: 'absolute', width: 200, height: 200, borderRadius: '50%',
          background: 'radial-gradient(circle, #7c3aed40, transparent 70%)',
          right: -50, top: -60, pointerEvents: 'none',
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1.2 }}>SWINGLAB GUIDE v5.2</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Badge kind="LIVE" /><Badge kind="RISK" />
          </div>
        </div>
        <h1 style={{ margin: '12px 0 8px', color: C.text, fontSize: 26, lineHeight: 1.2 }}>
          Mappa del sistema
        </h1>
        <p style={{ margin: 0, color: C.muted, lineHeight: 1.7, fontSize: 13, maxWidth: 640 }}>
          Diagrammi operativi dal codice di produzione. Paper Alpaca.
          Se non leggi <strong style={{ color: C.cyan }}>v5.2</strong> → hard refresh.
        </p>
      </div>

      <Section title="Diagramma pipeline" subtitle="Una run completa dell’Orchestrator" color={C.cyan} defaultOpen>
        <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.65, marginBottom: 12, paddingTop: 4 }}>
          Ogni ciclo di trading passa da questi nodi in sequenza. Il Risk è l’unico che autorizza size sul capitale.
        </div>
        <PipelineDiagram />
      </Section>

      <Section title="Diagramma stack" subtitle="Come è strutturata l’app" color={C.blue} defaultOpen>
        <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.65, marginBottom: 12, paddingTop: 4 }}>
          Quattro strati collegati: UI → API multi-agente → dati/broker → intelligence esterna.
        </div>
        <StackDiagram />
      </Section>

      <Section title="Diagramma Risk gate" subtitle="Perché un trade passa o muore" color={C.red} defaultOpen>
        <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.65, marginBottom: 12, paddingTop: 4 }}>
          Nessun ordine parte senza superare tutti i check. Metals clamp: GLD+SLV ≤ 10% equity.
        </div>
        <RiskDiagram />
      </Section>

      <Section title="Alpha — indicatori & confluence" subtitle="Motore quantitativo di selezione" color={C.green} defaultOpen>
        <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.65, marginBottom: 12, paddingTop: 4 }}>
          Feature calcolate sul data layer, poi score multi-fattore in AlphaStrategist.
          Soglia tipica <code style={{ color: C.cyan }}>min_confluence ≈ 48</code>.
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
          {['RSI', 'MACD', 'EMA10/20/50', 'Rel volume', 'POC', 'VAH/VAL', 'ATR', 'Patterns', 'Wyckoff', 'Accum', 'FVG', 'Weekly', 'POC shift', 'ML'].map((x) => (
            <Pill key={x} color={C.green}>{x}</Pill>
          ))}
        </div>
        <div style={{
          background: C.card2, borderRadius: 16, border: `1px solid ${C.border}`, padding: 16,
        }}>
          <FactorBar name="POC" max="+2.0" pct={80} rule="Distanza dal Point of Control del volume profile" />
          <FactorBar name="Wyckoff" max="+2.0" pct={80} rule="Spring / bullish phase (penalità se bearish)" />
          <FactorBar name="ML setup" max="+2.5" pct={100} rule="Predizione WIN del modello (score medio/forte)" />
          <FactorBar name="EMA align" max="+1.5" pct={60} rule="price > EMA10 > EMA20 > EMA50" />
          <FactorBar name="Sector rank" max="+1.5" pct={60} rule="Settore tra i top 3–5 del momento" />
          <FactorBar name="RSI" max="+1.0" pct={40} rule="Zona 40–60 (30–40 mezzo punto)" />
          <FactorBar name="MACD" max="+1.0" pct={40} rule="Istogramma positivo" />
          <FactorBar name="Volume" max="+1.0" pct={40} rule="Relative volume ≥ 1.5×" />
          <FactorBar name="Accum" max="+1.0" pct={40} rule="Accumulation score ≥ 40 / 70" />
          <FactorBar name="Patterns / FVG / Range" max="fino +3" pct={50} rule="Candlestick, fair value gap, posizione nel range" />
        </div>
        <p style={{ color: C.muted, fontSize: 12, margin: '12px 0 0', lineHeight: 1.6 }}>
          Setup score preliminare 0–100 (EMA, RSI, MACD, volume, POC, settore, pattern).
          Tipi: pullback_to_poc · breakout · ema_bounce · oversold_reversal · neutral.
        </p>
      </Section>

      <Section title="Canali di alpha" color={C.amber}>
        <div style={{ display: 'grid', gap: 10, paddingTop: 4 }}>
          {[
            ['ALPHA', 'LIVE', C.blue, 'Path principale: pullback/setup su confluence.'],
            ['MAX Strategy', 'SHADOW', C.amber, 'Structure multi-TF. Shadow sizing; live solo con flag + slot.'],
            ['TREND', 'GATED', C.purple, 'Leadership/trend. Live se trend_live_enabled.'],
            ['METALS', 'NEW', C.gold, 'GLD+SLV nello stesso pipeline, clamp 10%.'],
          ].map(([n, b, c, d]) => (
            <div key={n} style={{
              background: C.card2, borderRadius: 14, padding: 14,
              border: `1px solid ${C.border}`, borderTop: `3px solid ${c}`,
              display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start',
            }}>
              <div>
                <div style={{ color: c, fontWeight: 800 }}>{n}</div>
                <div style={{ color: C.muted, fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>{d}</div>
              </div>
              <Badge kind={b} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Max Strategy — stati" color={C.amber}>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', padding: '8px 0 4px',
        }}>
          {['ARMED', 'TRIGGERED', 'CONFIRMED', 'WAIT_RETEST', 'INVALIDATED', 'EXPIRED', 'CLOSED'].map((s, i, arr) => (
            <React.Fragment key={s}>
              <span style={{
                padding: '8px 12px', borderRadius: 10, fontSize: 11, fontWeight: 800,
                color: C.amber, background: `${C.amber}15`, border: `1px solid ${C.amber}44`,
              }}>{s}</span>
              {i < arr.length - 1 && <span style={{ color: C.dim, alignSelf: 'center' }}>→</span>}
            </React.Fragment>
          ))}
        </div>
        <p style={{ color: C.muted, fontSize: 12, margin: '10px 0 0', lineHeight: 1.6 }}>
          Shadow: WOULD_APPROVE / REDUCE / REJECT. Esecuzione live gated da max_live_enabled.
        </p>
      </Section>

      <Section title="LLM & Desk Brief" color={C.purple}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingTop: 4 }}>
          {['Gemini', 'Groq', 'Cerebras'].map((p, i) => (
            <React.Fragment key={p}>
              <span style={{
                padding: '10px 14px', borderRadius: 12, fontWeight: 800, fontSize: 12,
                color: C.purple, background: `${C.purple}18`, border: `1px solid ${C.purple}44`,
              }}>{p}</span>
              {i < 2 && <span style={{ color: C.dim }}>→</span>}
            </React.Fragment>
          ))}
        </div>
        <p style={{ color: C.muted, fontSize: 12.5, margin: '12px 0 0', lineHeight: 1.65 }}>
          Solo narrativa (Desk Brief 160–220 parole + Telegram). <strong style={{ color: C.text }}>Non inviano ordini.</strong>
          Fallback strutturato se le API non rispondono.
        </p>
      </Section>

      <Section title="Disclosure" color={C.pink}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, paddingTop: 4 }}>
          <div style={{ background: '#071a10', border: `1px solid ${C.green}44`, borderRadius: 14, padding: 14 }}>
            <div style={{ color: C.green, fontWeight: 900, marginBottom: 6 }}>È</div>
            <div style={{ color: C.muted, fontSize: 11.5, lineHeight: 1.55 }}>
              Software multi-agente swing US · risk engine esplicito · paper Alpaca · shadow Max
            </div>
          </div>
          <div style={{ background: '#1a0c0c', border: `1px solid ${C.red}44`, borderRadius: 14, padding: 14 }}>
            <div style={{ color: C.red, fontWeight: 900, marginBottom: 6 }}>Non è</div>
            <div style={{ color: C.muted, fontSize: 11.5, lineHeight: 1.55 }}>
              Fondo regolamentato · garanzia vs SPY · track record auditato · AI che ordina da sola
            </div>
          </div>
        </div>
      </Section>

      <div style={{
        background: 'linear-gradient(120deg, #0f172a, #1e1b4b)',
        border: '1px solid #6d28d9', borderRadius: 18, padding: 18,
      }}>
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1 }}>BOTTOM LINE</div>
        <p style={{ margin: '8px 0 0', color: C.text, lineHeight: 1.7, fontSize: 13 }}>
          Dati → Alpha (confluence) → Risk (DPS×Kelly×limiti) → APM/Executor su Alpaca paper.
          LLM solo per raccontare. Il giudizio sta sulla disciplina del Risk e sulla qualità del segnale.
        </p>
      </div>

      <p style={{ color: C.dim, fontSize: 11, textAlign: 'center', marginTop: 16 }}>
        Per diagrammi interattivi drag-and-drop in futuro: libreria <code>@xyflow/react</code> (React Flow).
        Questa pagina usa SVG nativo, zero dipendenze extra.
      </p>
    </div>
  );
}
