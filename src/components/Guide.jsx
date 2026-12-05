import React, { useState } from 'react';

const C = {
  card: '#0c1220', card2: '#111827', border: '#1e293b', text: '#e2e8f0',
  muted: '#94a3b8', dim: '#64748b', cyan: '#22d3ee', blue: '#3b82f6',
  green: '#22c55e', amber: '#f59e0b', red: '#ef4444', purple: '#a78bfa',
  pink: '#ec4899', gold: '#eab308',
};

const badgeColors = {
  LIVE: C.green, SHADOW: C.amber, GATED: C.purple, BACKTEST: '#818cf8',
  RISK: C.red, NEW: C.cyan, OFF: C.dim,
};

function Badge({ kind }) {
  const color = badgeColors[kind] || C.dim;
  return (
    <span style={{
      fontSize: 9, fontWeight: 800, letterSpacing: 0.5, padding: '2px 8px',
      borderRadius: 999, color, background: `${color}18`, border: `1px solid ${color}44`,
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
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 16,
      marginBottom: 16, overflow: 'hidden',
    }}>
      <button type="button" onClick={() => setOpen((v) => !v)} style={{
        width: '100%', textAlign: 'left', background: 'transparent', border: 'none',
        cursor: 'pointer', padding: '16px 18px', display: 'flex', alignItems: 'center',
        gap: 12, borderBottom: open ? `1px solid ${C.border}` : 'none',
      }}>
        <div style={{ width: 4, height: 28, borderRadius: 4, background: color, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: C.text, fontWeight: 800, fontSize: 15 }}>{title}</div>
          {subtitle && <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>{subtitle}</div>}
        </div>
        <span style={{ color: C.dim, fontSize: 12 }}>{open ? '▼' : '▶'}</span>
      </button>
      {open && (
        <div style={{ padding: '16px 18px 20px', color: C.muted, fontSize: 12.5, lineHeight: 1.75 }}>
          {children}
        </div>
      )}
    </section>
  );
}

/** Vertical pipeline step — reads well on mobile */
function VStep({ n, title, detail, color, badge }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 36, flexShrink: 0 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 999, background: `${color}22`,
          border: `2px solid ${color}`, color, fontWeight: 900, fontSize: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{n}</div>
        <div style={{ flex: 1, width: 2, background: `${color}44`, minHeight: 12, marginTop: 4 }} />
      </div>
      <div style={{
        flex: 1, background: C.card2, border: `1px solid ${C.border}`, borderLeft: `3px solid ${color}`,
        borderRadius: 12, padding: '12px 14px', marginBottom: 10,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
          <span style={{ color, fontWeight: 800, fontSize: 13 }}>{title}</span>
          {badge && <Badge kind={badge} />}
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: C.muted, lineHeight: 1.55 }}>{detail}</div>
      </div>
    </div>
  );
}

function Layer({ title, items, color }) {
  return (
    <div style={{
      background: C.card2, border: `1px solid ${color}55`, borderRadius: 12,
      padding: 12, marginBottom: 8, borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ color, fontWeight: 800, fontSize: 12, marginBottom: 6 }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {items.map((x) => <Pill key={x} color={color}>{x}</Pill>)}
      </div>
    </div>
  );
}

function FactorRow({ name, max, rule }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '88px 44px 1fr', gap: 8,
      padding: '8px 0', borderBottom: `1px solid ${C.border}`, alignItems: 'start',
    }}>
      <div style={{ color: C.cyan, fontWeight: 700, fontSize: 12 }}>{name}</div>
      <div style={{ color: C.amber, fontFamily: 'monospace', fontSize: 11 }}>{max}</div>
      <div style={{ color: C.muted, fontSize: 11.5, lineHeight: 1.45 }}>{rule}</div>
    </div>
  );
}

export default function Guide() {
  return (
    <div style={{ maxWidth: 920, margin: '0 auto', paddingBottom: 24 }}>
      {/* HERO */}
      <div style={{
        background: 'linear-gradient(145deg,#0f172a 0%,#1e1b4b 50%,#0c1220 100%)',
        border: '1px solid #4c1d95', borderRadius: 20, padding: 22, marginBottom: 14,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1 }}>SWINGLAB GUIDE v5.1</div>
          <Badge kind="LIVE" />
        </div>
        <h1 style={{ margin: '10px 0 8px', color: C.text, fontSize: 24, lineHeight: 1.25 }}>
          Come lavora il sistema — mappa completa
        </h1>
        <p style={{ margin: 0, color: C.muted, lineHeight: 1.7, fontSize: 13 }}>
          Solo fatti dal codice di produzione. Paper Alpaca. Nessun pitch: architettura, indicatori,
          rischio, limiti. Se non vedi <strong style={{ color: C.cyan }}>GUIDE v5.1</strong> in alto,
          fai hard refresh (cache).
        </p>
      </div>

      {/* ═══════ DIAGRAM 1: STACK ═══════ */}
      <Section title="Diagramma A · Stack applicativo" subtitle="Dall’UI al broker" color={C.cyan} defaultOpen>
        <Layer color={C.cyan} title="1 · Frontend (Vercel)" items={['React', 'Dashboard', 'Stocks', 'Agents', 'Alpaca', 'Settings', 'Guide']} />
        <div style={{ textAlign: 'center', color: C.dim, fontSize: 18, margin: '2px 0 6px' }}>↓ HTTPS API</div>
        <Layer color={C.blue} title="2 · Backend (Render · FastAPI)" items={['Orchestrator', 'Macro', 'Alpha', 'Risk', 'APM', 'Executor', 'LLM service']} />
        <div style={{ textAlign: 'center', color: C.dim, fontSize: 18, margin: '2px 0 6px' }}>↓</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Layer color={C.green} title="3a · Stato" items={['MongoDB', 'assets', 'bars', 'trades', 'agent_state']} />
          <Layer color={C.amber} title="3b · Broker" items={['Alpaca Paper', 'notional', 'positions', '23/5']} />
        </div>
        <div style={{ textAlign: 'center', color: C.dim, fontSize: 18, margin: '2px 0 6px' }}>↓</div>
        <Layer color={C.purple} title="4 · Intelligence esterna" items={['Gemini', 'Groq', 'Cerebras', 'ML models', 'Telegram']} />
      </Section>

      {/* ═══════ DIAGRAM 2: PIPELINE ═══════ */}
      <Section title="Diagramma B · Pipeline di una run" subtitle="Orchestrator.run — ordine reale" color={C.blue} defaultOpen>
        <VStep n="1" color={C.cyan} badge="LIVE" title="Alpaca snapshot"
          detail="Equity, cash, buying power, posizioni. Se Alpaca non risponde → stop pipeline." />
        <VStep n="2" color={C.blue} badge="LIVE" title="MacroAnalyst"
          detail="Regime, confidence, exposure_multiplier, breadth, leadership, rotazione, crash radar, focus/avoid sectors." />
        <VStep n="3" color={C.green} badge="LIVE" title="AlphaStrategist"
          detail="Confluence multi-fattore, candidati long, sell signals, channel ALPHA/MAX/TREND, integrazione ML e Max shadow." />
        <VStep n="4" color={C.red} badge="RISK" title="RiskManager"
          detail="Unica porta sul capitale: loss limits, settori, R/R, DPS × Kelly × regime, slot canali, metals ≤10%, notional size." />
        <VStep n="5" color={C.amber} badge="LIVE" title="APM"
          detail="Trigger urgenti (hard SL software) + gestione posizioni (scale-out / trailing)." />
        <VStep n="6" color={C.pink} badge="LIVE" title="Executor"
          detail="Ordini notional su Alpaca, cancel BUY stale, reconcile pending, non tocca SL/TP aperti." />
        <VStep n="7" color={C.purple} badge="LIVE" title="Desk Brief"
          detail="Testo PM 160–220 parole via LLM (Gemini→Groq→Cerebras) o fallback strutturato + Telegram." />
        <p style={{ margin: '8px 0 0', fontSize: 11.5 }}>
          In parallelo: <strong style={{ color: C.text }}>data refresh</strong> aggiorna ~300 ticker + GLD/SLV.
          Loop <strong style={{ color: C.text }}>positions-tick ~15 min</strong> riesegue APM in sessione 23/5.
        </p>
      </Section>

      {/* ═══════ DIAGRAM 3: RISK TREE ═══════ */}
      <Section title="Diagramma C · Albero decisionale Risk" subtitle="Perché un trade passa o muore" color={C.red} defaultOpen>
        <div style={{
          background: C.card2, borderRadius: 12, border: `1px solid ${C.border}`,
          padding: 14, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 11, lineHeight: 1.7, color: C.text, overflowX: 'auto',
        }}>
{`Candidato Alpha/Max/Trend
        │
        ├─ Loss status = stopped? ─────────────── REJECT (mercato chiuso al rischio)
        ├─ Già in portafoglio? ────────────────── REJECT
        ├─ Max posizioni raggiunto? ───────────── REJECT
        ├─ Settore pieno? ─────────────────────── REJECT
        ├─ Channel MAX/TREND senza slot live? ─── REJECT
        ├─ R/R < minimo canale? ───────────────── REJECT
        ├─ Size (DPS×Kelly×regime) < min $? ───── REJECT
        ├─ Metals e room GLD+SLV esaurito? ────── REJECT
        ├─ Cash insufficiente? ────────────────── REJECT
        │
        └─ PASS → notional_usd approved → Executor`}
        </div>
        <div style={{
          marginTop: 12, background: '#180f0f', border: `1px solid ${C.red}55`,
          borderRadius: 10, padding: 12, fontFamily: 'ui-monospace, monospace',
          fontSize: 11.5, color: C.text,
        }}>
          size ≈ equity × %base × exposure_regime × loss_mod × DPS × Kelly
          poi min(cash, max position, metals room)
        </div>
      </Section>

      {/* WHAT IT IS */}
      <Section title="1 · Perimetro reale" subtitle="Cosa stai valutando" color={C.gold}>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li><strong style={{ color: C.text }}>Universo:</strong> ~300 equity USA su 11 settori. SPY/QQQ/IWM/RSP = riferimento macro, non stock-picking primario.</li>
          <li><strong style={{ color: C.text }}>Metalli:</strong> GLD+SLV, esposizione combinata max 10% equity.</li>
          <li><strong style={{ color: C.text }}>Broker:</strong> Alpaca paper, buy notional/fractional, stop anche software (APM).</li>
          <li><strong style={{ color: C.text }}>Sessione:</strong> 23/5 America/New_York (RTH + extended + overnight, maintenance ~20–21 ET).</li>
          <li><strong style={{ color: C.text }}>Non è:</strong> fondo regolamentato, track record auditato da terzi, gestione capitale terzi.</li>
        </ul>
      </Section>

      {/* AGENTS */}
      <Section title="2 · Agenti — mandati" color={C.green}>
        {[{
          n: 'MacroAnalyst', c: C.cyan, b: 'LIVE',
          d: 'Regime (isteresi), leadership, crash radar, exposure_multiplier. Non ordina.',
        }, {
          n: 'AlphaStrategist', c: C.blue, b: 'LIVE',
          d: 'Confluence, candidati, sells, channel. Non dimensiona capitale.',
        }, {
          n: 'RiskManager', c: C.red, b: 'RISK',
          d: 'Unico autorizzatore size: limiti, DPS, Kelly, metalli, slot canali.',
        }, {
          n: 'APM', c: C.green, b: 'LIVE',
          d: 'Post-ingresso: hard SL, scale-out, trailing. Tick 23/5.',
        }, {
          n: 'Executor', c: C.amber, b: 'LIVE',
          d: 'Traduce approved in ordini Alpaca + igiene pending/stale.',
        }].map((a) => (
          <div key={a.n} style={{
            background: C.card2, borderRadius: 10, borderLeft: `3px solid ${a.c}`,
            padding: '10px 12px', marginBottom: 8, display: 'flex', justifyContent: 'space-between', gap: 8,
          }}>
            <div>
              <div style={{ color: a.c, fontWeight: 800 }}>{a.n}</div>
              <div style={{ fontSize: 12, marginTop: 2 }}>{a.d}</div>
            </div>
            <Badge kind={a.b} />
          </div>
        ))}
      </Section>

      {/* ALPHA INDICATORS */}
      <Section title="3 · Alpha — indicatori e confluence" subtitle="Dal codice data_fetcher + AlphaStrategist" color={C.blue} defaultOpen>
        <div style={{ color: C.text, fontWeight: 700, marginBottom: 6 }}>Feature calcolate</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
          {['RSI', 'MACD hist', 'EMA10', 'EMA20', 'EMA50', 'Rel volume', 'POC', 'VAH/VAL', 'ATR', 'Patterns', 'Wyckoff', 'Accumulation', 'FVG', 'Weekly trend', 'POC shift'].map((x) => (
            <Pill key={x} color={C.blue}>{x}</Pill>
          ))}
        </div>

        <div style={{ color: C.text, fontWeight: 700, marginBottom: 6 }}>Setup score 0–100</div>
        <p style={{ marginTop: 0 }}>
          EMA alignment, RSI zone, MACD>0, relative volume, distanza POC, sector strength, pattern bonus.
          Tipi: pullback_to_poc · breakout · ema_bounce · oversold_reversal · overbought_warning · neutral.
        </p>

        <div style={{ color: C.text, fontWeight: 700, margin: '12px 0 6px' }}>Fattori confluence (punti max)</div>
        <div style={{ background: C.card2, borderRadius: 12, border: `1px solid ${C.border}`, padding: '4px 12px 8px' }}>
          <FactorRow name="POC" max="+2.0" rule="Vicino al Point of Control del volume profile" />
          <FactorRow name="Patterns" max="+2.0" rule="Candlestick bullish" />
          <FactorRow name="RSI" max="+1.0" rule="Zona 40–60 (o 30–40 mezzo punto)" />
          <FactorRow name="MACD" max="+1.0" rule="Istogramma positivo" />
          <FactorRow name="EMA" max="+1.5" rule="price>EMA10>EMA20>EMA50 (o parziale)" />
          <FactorRow name="Volume" max="+1.0" rule="Relative volume ≥ 1.5x" />
          <FactorRow name="Sector" max="+1.5" rule="Rank settoriale top 3/5" />
          <FactorRow name="Wyckoff" max="+2.0" rule="Spring / bullish (negativo se bearish)" />
          <FactorRow name="Accum" max="+1.0" rule="Accumulation score ≥40/70" />
          <FactorRow name="FVG" max="+0.5" rule="Fair value gap bullish aperti" />
          <FactorRow name="Range" max="+0.5" rule="Posizione bassa nel range (<30%)" />
          <FactorRow name="ML" max="+2.5" rule="Modello setup WIN con score medio/forte" />
          <FactorRow name="MTF / Trend / POCShift" max="var" rule="Conferme multi-timeframe e shift del valore" />
        </div>
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          Soglia <code>min_confluence</code> (tipica ~48, con floor). Solo sopra soglia → Risk.
        </p>
      </Section>

      {/* CHANNELS */}
      <Section title="4 · Canali" color={C.amber}>
        <div style={{ display: 'grid', gap: 8 }}>
          {[
            ['ALPHA', 'LIVE', C.blue, 'Stock-picking pullback/setup su confluence. Path principale.'],
            ['MAX Strategy', 'SHADOW', C.amber, 'Structure weekly/daily/4H. Shadow sizing; live solo se flag + slot.'],
            ['TREND', 'GATED', C.purple, 'Leadership/trend. Live se trend_live_enabled + slot.'],
            ['Crash Deploy', 'GATED', C.red, 'Path opzionale su stress estremo (Settings), non default picking.'],
            ['METALS', 'NEW', C.gold, 'GLD+SLV nello stesso pipeline, clamp 10% equity.'],
          ].map(([n, b, c, d]) => (
            <div key={n} style={{
              background: C.card2, borderRadius: 10, padding: 12, borderTop: `3px solid ${c}`,
              display: 'flex', justifyContent: 'space-between', gap: 8,
            }}>
              <div>
                <div style={{ color: c, fontWeight: 800 }}>{n}</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>{d}</div>
              </div>
              <Badge kind={b} />
            </div>
          ))}
        </div>
      </Section>

      {/* MAX */}
      <Section title="5 · Max Strategy — stati" color={C.amber}>
        <div style={{
          background: C.card2, borderRadius: 10, padding: 12, border: `1px solid ${C.border}`,
          fontFamily: 'ui-monospace, monospace', fontSize: 11.5, color: C.text, lineHeight: 1.8,
        }}>
          ARMED → TRIGGERED → CONFIRMED_4H / CONFIRMED_DAILY / WAIT_RETEST
          → INVALIDATED · EXPIRED · CLOSED
        </div>
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          Shadow: WOULD_APPROVE / REDUCE / REJECT. Live gated da <code>max_live_enabled</code>.
        </p>
      </Section>

      {/* LLM */}
      <Section title="6 · LLM" color={C.purple}>
        <p style={{ marginTop: 0 }}>
          Catena <strong style={{ color: C.text }}>Gemini → Groq → Cerebras</strong> con liste modelli candidati.
          Desk Brief narrativo. <strong style={{ color: C.text }}>Non invia ordini</strong>. Fallback testuale se API giù.
        </p>
      </Section>

      {/* LIMITS */}
      <Section title="7 · Disclosure investitore" color={C.pink}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div style={{ background: '#0a1f14', border: `1px solid ${C.green}44`, borderRadius: 12, padding: 12 }}>
            <div style={{ color: C.green, fontWeight: 800, marginBottom: 6 }}>È</div>
            <div style={{ fontSize: 11.5, lineHeight: 1.55 }}>
              Software multi-agente swing US · risk engine esplicito · paper Alpaca · shadow Max · audit trade interno
            </div>
          </div>
          <div style={{ background: '#1a1010', border: `1px solid ${C.red}44`, borderRadius: 12, padding: 12 }}>
            <div style={{ color: C.red, fontWeight: 800, marginBottom: 6 }}>Non è</div>
            <div style={{ fontSize: 11.5, lineHeight: 1.55 }}>
              Fondo regolamentato · garanzia vs SPY · track record auditato terzi · “AI che decide i trade da sola”
            </div>
          </div>
        </div>
      </Section>

      <div style={{
        background: 'linear-gradient(90deg,#0f172a,#1e1b4b)', border: '1px solid #4c1d95',
        borderRadius: 16, padding: 16,
      }}>
        <div style={{ color: C.purple, fontWeight: 800, fontSize: 11 }}>BOTTOM LINE</div>
        <p style={{ margin: '8px 0 0', color: C.text, lineHeight: 1.65, fontSize: 13 }}>
          Dati → Alpha (confluence) → Risk (DPS×Kelly×limiti) → APM/Executor su Alpaca paper.
          LLM solo per raccontare. Giudicate disciplina del Risk e qualità del segnale, non lo slogan.
        </p>
      </div>
    </div>
  );
}
