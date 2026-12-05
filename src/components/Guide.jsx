import React, { useState } from 'react';

/* ─────────────────────────────────────────────────────────────
   SwingLab — Investor System Guide (factual, production-based)
   ───────────────────────────────────────────────────────────── */

const C = {
  bg: '#070b14',
  card: '#0c1220',
  card2: '#111827',
  border: '#1e293b',
  text: '#e2e8f0',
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

const badgeColors = {
  LIVE: C.green,
  SHADOW: C.amber,
  GATED: C.purple,
  BACKTEST: '#818cf8',
  RISK: C.red,
  NEW: C.cyan,
  OFF: C.dim,
};

function Badge({ kind }) {
  const color = badgeColors[kind] || C.dim;
  return (
    <span style={{
      fontSize: 9, fontWeight: 800, letterSpacing: 0.6, padding: '2px 8px',
      borderRadius: 999, color, background: `${color}18`, border: `1px solid ${color}44`,
      whiteSpace: 'nowrap',
    }}>{kind}</span>
  );
}

function Pill({ children, color = C.cyan }) {
  return (
    <span style={{
      display: 'inline-block', fontSize: 10.5, fontWeight: 600, color,
      background: `${color}14`, border: `1px solid ${color}33`, borderRadius: 6,
      padding: '3px 8px', margin: '2px',
    }}>{children}</span>
  );
}

function Section({ id, title, subtitle, color = C.blue, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section id={id} style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 16,
      marginBottom: 16, overflow: 'hidden',
    }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%', textAlign: 'left', background: 'transparent', border: 'none',
          cursor: 'pointer', padding: '16px 18px', display: 'flex', alignItems: 'center',
          gap: 12, borderBottom: open ? `1px solid ${C.border}` : 'none',
        }}
      >
        <div style={{ width: 4, height: 28, borderRadius: 4, background: color, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: C.text, fontWeight: 800, fontSize: 15 }}>{title}</div>
          {subtitle && <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>{subtitle}</div>}
        </div>
        <span style={{ color: C.dim, fontSize: 12 }}>{open ? '▼' : '▶'}</span>
      </button>
      {open && <div style={{ padding: '16px 18px 20px', color: C.muted, fontSize: 12.5, lineHeight: 1.75 }}>{children}</div>}
    </section>
  );
}

function FlowNode({ label, sub, color, badge }) {
  return (
    <div style={{
      minWidth: 110, flex: '1 1 110px', background: C.card2, border: `1px solid ${color}55`,
      borderTop: `3px solid ${color}`, borderRadius: 10, padding: '10px 10px 12px', textAlign: 'center',
    }}>
      <div style={{ color, fontWeight: 800, fontSize: 11 }}>{label}</div>
      {sub && <div style={{ color: C.dim, fontSize: 10, marginTop: 4, lineHeight: 1.4 }}>{sub}</div>}
      {badge && <div style={{ marginTop: 6 }}><Badge kind={badge} /></div>}
    </div>
  );
}

function Arrow() {
  return <div style={{ color: C.dim, fontWeight: 700, fontSize: 16, alignSelf: 'center', padding: '0 2px' }}>→</div>;
}

function FactorRow({ name, max, rule }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '90px 48px 1fr', gap: 8, alignItems: 'start',
      padding: '8px 0', borderBottom: `1px solid ${C.border}`,
    }}>
      <div style={{ color: C.cyan, fontWeight: 700, fontSize: 12 }}>{name}</div>
      <div style={{ color: C.amber, fontFamily: 'monospace', fontSize: 11 }}>+{max}</div>
      <div style={{ color: C.muted, fontSize: 11.5, lineHeight: 1.5 }}>{rule}</div>
    </div>
  );
}

function SchemaBox({ title, items, color }) {
  return (
    <div style={{
      background: C.card2, border: `1px solid ${C.border}`, borderRadius: 12,
      padding: 14, borderTop: `3px solid ${color}`,
    }}>
      <div style={{ color, fontWeight: 800, fontSize: 12, marginBottom: 8 }}>{title}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {items.map((x) => <Pill key={x} color={color}>{x}</Pill>)}
      </div>
    </div>
  );
}

export default function Guide() {
  return (
    <div style={{ maxWidth: 980, margin: '0 auto' }}>
      {/* HERO */}
      <div style={{
        background: `linear-gradient(145deg, #0f172a 0%, #1e1b4b 45%, #0c1220 100%)`,
        border: `1px solid #4c1d95`, borderRadius: 20, padding: '28px 26px', marginBottom: 18,
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', right: -40, top: -40, width: 180, height: 180,
          background: 'radial-gradient(circle, #7c3aed33, transparent 70%)', pointerEvents: 'none',
        }} />
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1.2 }}>
          SWINGLAB · SYSTEM DISCLOSURE
        </div>
        <h1 style={{ margin: '10px 0 12px', color: C.text, fontSize: 26, lineHeight: 1.25 }}>
          Come funziona il sistema —
          <span style={{ color: C.cyan }}> senza marketing</span>
        </h1>
        <p style={{ margin: 0, color: C.muted, lineHeight: 1.75, maxWidth: 720 }}>
          Documento tecnico-operativo per un interlocutore esperto. Descrive architettura, agenti,
          indicatori, rischio, LLM e limiti <strong style={{ color: C.text }}>come risultano dal codice di produzione</strong>.
          Ambiente attuale: <strong style={{ color: C.green }}>Alpaca paper</strong>. Non gestisce capitale di terzi.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          {[ ['LIVE', 'ordini paper'], ['SHADOW', 'valuta senza comprare'], ['GATED', 'live solo se flag ON'], ['RISK', 'vincolo hard'] ].map(([k, t]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Badge kind={k} /><span style={{ color: C.dim, fontSize: 11 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* TOC */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
        padding: 14, marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8,
      }}>
        {[
          ['#arch', 'Architettura'],
          ['#pipeline', 'Pipeline'],
          ['#agents', 'Agenti'],
          ['#alpha', 'Alpha & indicatori'],
          ['#max', 'Max Strategy'],
          ['#risk', 'Risk & sizing'],
          ['#llm', 'LLM'],
          ['#ops', 'Operatività 23/5'],
          ['#limits', 'Limiti'],
        ].map(([href, label]) => (
          <a key={href} href={href} style={{
            color: C.cyan, textDecoration: 'none', fontSize: 11.5, fontWeight: 600,
            padding: '5px 10px', borderRadius: 8, background: `${C.cyan}12`, border: `1px solid ${C.cyan}33`,
          }}>{label}</a>
        ))}
      </div>

      {/* ARCHITECTURE SCHEMA */}
      <Section id="arch" title="1 · Architettura del sistema" subtitle="Stack, confini e flusso dei dati" color={C.cyan}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginBottom: 14 }}>
          <SchemaBox color={C.cyan} title="Frontend" items={['React (Vercel)', 'Dashboard / Stocks / Agents', 'Guide · Settings · Health']} />
          <SchemaBox color={C.blue} title="Backend API" items={['FastAPI (Render)', 'Orchestrator', 'Agents · Routes · Services']} />
          <SchemaBox color={C.green} title="Dati & stato" items={['MongoDB', 'assets · bars · trades', 'agent_state · SharedBrain']} />
          <SchemaBox color={C.amber} title="Esecuzione" items={['Alpaca Paper API', 'Notional / fractional', '23/5 sessions']} />
          <SchemaBox color={C.purple} title="Intelligence" items={['LLM: Gemini→Groq→Cerebras', 'ML setup/trend', 'Desk Brief + Telegram']} />
          <SchemaBox color={C.gold} title="Universo" items={['~300 US equities', '11 settori', 'GLD + SLV ≤10%']} />
        </div>

        <div style={{
          background: C.card2, border: `1px solid ${C.border}`, borderRadius: 12,
          padding: 14, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 11, lineHeight: 1.65, color: C.text, overflowX: 'auto',
        }}>
{`┌──────────────┐    cron / refresh     ┌─────────────────────┐
│  Market data │ ───────────────────▶ │  MongoDB feature    │
│  (bars/API)  │                      │  store (assets)     │
└──────────────┘                      └──────────┬──────────┘
                                                 │
                                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│                     ORCHESTRATOR.run()                           │
│  Macro → Alpha → Risk → APM → Executor → Desk Brief              │
└────────────────────────────┬─────────────────────────────────────┘
                             │ approved trades
                             ▼
                    ┌─────────────────┐
                    │  Alpaca Paper   │
                    │  orders/pos     │
                    └────────┬────────┘
                             │
              positions-tick │ (ogni ~15 min in sessione)
                             ▼
                      APM force loop`}
        </div>
        <p style={{ marginBottom: 0, marginTop: 12 }}>
          SPY / QQQ / IWM / RSP entrano come <strong style={{ color: C.text }}>riferimenti macro e relative strength</strong>,
          non come universo primario di stock-picking. L’universo operativo è equity settoriale + sleeve metalli.
        </p>
      </Section>

      {/* PIPELINE */}
      <Section id="pipeline" title="2 · Pipeline operativa (una run completa)" subtitle="Ordine reale in Orchestrator.run" color={C.blue}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'stretch', marginBottom: 14 }}>
          <FlowNode color={C.cyan} label="1 · Alpaca" sub="equity, cash, positions" badge="LIVE" />
          <Arrow />
          <FlowNode color={C.blue} label="2 · Macro" sub="regime · exposure · leadership" badge="LIVE" />
          <Arrow />
          <FlowNode color={C.green} label="3 · Alpha" sub="candidati · sells · channel" badge="LIVE" />
          <Arrow />
          <FlowNode color={C.red} label="4 · Risk" sub="approve · size · clamp" badge="RISK" />
          <Arrow />
          <FlowNode color={C.amber} label="5 · APM" sub="urgent + manage" badge="LIVE" />
          <Arrow />
          <FlowNode color={C.pink} label="6 · Executor" sub="ordini · reconcile" badge="LIVE" />
          <Arrow />
          <FlowNode color={C.purple} label="7 · Desk Brief" sub="LLM o fallback" badge="LIVE" />
        </div>
        <p style={{ marginTop: 0 }}>
          Se Alpaca non risponde, la pipeline si ferma. Il Risk è l’unica porta che autorizza size sul capitale.
          L’Executor non inventa trade: esegue solo ciò che il Risk ha approved (più uscite APM).
        </p>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 10,
        }}>
          <div style={{ background: C.card2, borderRadius: 10, padding: 12, border: `1px solid ${C.border}` }}>
            <div style={{ color: C.cyan, fontWeight: 800, fontSize: 12, marginBottom: 6 }}>Data refresh</div>
            <div style={{ fontSize: 11.5 }}>Aggiorna barre/feature ~300 ticker (+ GLD/SLV). Lock anti-doppio run. Alimenta Alpha senza ricalcolare tutto a ogni tick.</div>
          </div>
          <div style={{ background: C.card2, borderRadius: 10, padding: 12, border: `1px solid ${C.border}` }}>
            <div style={{ color: C.amber, fontWeight: 800, fontSize: 12, marginBottom: 6 }}>Positions tick 23/5</div>
            <div style={{ fontSize: 11.5 }}>Loop interno (tipicamente 15 min) con <code>force_apm</code>: gestisce posizioni anche in extended/overnight quando la sessione è aperta.</div>
          </div>
        </div>
      </Section>

      {/* AGENTS */}
      <Section id="agents" title="3 · Agenti multi-agente — mandati" subtitle="Chi decide cosa, e cosa non può fare" color={C.green}>
        <div style={{ display: 'grid', gap: 10 }}>
          {[{
            name: 'MacroAnalyst', color: C.cyan, badge: 'LIVE',
            does: 'Classifica regime di mercato (con isteresi), breadth, volatilità, leadership (RSP/QQQ/IWM), rotazione settoriale, crash radar, settori focus/avoid. Produce exposure_multiplier.',
            not: 'Non invia ordini. Non dimensiona le posizioni.',
          }, {
            name: 'AlphaStrategist', color: C.blue, badge: 'LIVE',
            does: 'Calcola confluence multi-fattore, filtra per soglia, genera buy candidates e sell signals, assegna channel (ALPHA/MAX/TREND), integra ML e shadow Max.',
            not: 'Non autorizza il capitale. Non parla con Alpaca.',
          }, {
            name: 'RiskManager', color: C.red, badge: 'RISK',
            does: 'Loss limits, max posizioni, max per settore, R/R min per canale, DPS × Kelly × regime, slot MAX/TREND, sleeve metalli 10%, notional sizing.',
            not: 'Non cerca alpha. Se status=stopped, azzera i nuovi ingressi.',
          }, {
            name: 'APM', color: C.green, badge: 'LIVE',
            does: 'Hard stop software, scale-out a livelli, trailing/tighten, gestione post-ingresso anche fuori sola RTH nel tick 23/5.',
            not: 'Non apre nuove idee di alpha da zero.',
          }, {
            name: 'Executor', color: C.amber, badge: 'LIVE',
            does: 'Ordini notional, cancel BUY stale, reconcile pending, protezione ordini SL/TP esistenti, log trade con channel di origine.',
            not: 'Non riscrive le decision del Risk.',
          }].map((a) => (
            <div key={a.name} style={{
              background: C.card2, borderRadius: 12, border: `1px solid ${C.border}`,
              borderLeft: `4px solid ${a.color}`, padding: 14,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                <span style={{ color: a.color, fontWeight: 800 }}>{a.name}</span>
                <Badge kind={a.badge} />
              </div>
              <div style={{ marginBottom: 6 }}><strong style={{ color: C.text }}>Fa:</strong> {a.does}</div>
              <div><strong style={{ color: C.dim }}>Non fa:</strong> {a.not}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* ALPHA INDICATORS */}
      <Section id="alpha" title="4 · Alpha — indicatori e confluence" subtitle="Motore quantitativo di selezione titoli (codice AlphaStrategist + data_fetcher)" color={C.blue} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Prima del ranking, il data layer calcola feature tecniche per ogni ticker. Poi Alpha costruisce un
          <strong style={{ color: C.text }}> confluence score multi-fattore</strong> (pesabile), normalizzato,
          e tiene solo i titoli sopra <code>min_confluence</code> (default operativo intorno a 48, con floor).
        </p>

        <div style={{ color: C.text, fontWeight: 800, fontSize: 13, margin: '14px 0 8px' }}>A · Feature tecniche calcolate sui dati</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {['RSI', 'MACD histogram', 'EMA10 / EMA20 / EMA50', 'Relative volume', 'Volume Profile POC', 'VAH / VAL', 'ATR (target/stop)', 'Candlestick patterns', 'Wyckoff phase/signal', 'Accumulation score', 'FVG (fair value gaps)', 'Weekly trend', 'POC shift'].map((x) => (
            <Pill key={x} color={C.blue}>{x}</Pill>
          ))}
        </div>

        <div style={{ color: C.text, fontWeight: 800, fontSize: 13, margin: '8px 0' }}>B · Setup score (0–100) — scoring preliminare</div>
        <p style={{ marginTop: 0 }}>
          Funzione <code>calc_setup_score</code>: somma punti da allineamento EMA, RSI, MACD>0, volume relativo,
          distanza dal POC, strength settoriale, bonus pattern. Tipi rilevati:
          <em> pullback_to_poc, breakout, ema_bounce, oversold_reversal, overbought_warning, neutral</em>.
        </p>

        <div style={{ color: C.text, fontWeight: 800, fontSize: 13, margin: '14px 0 6px' }}>C · Fattori di confluence (AlphaStrategist._calc_confluence)</div>
        <div style={{
          background: C.card2, border: `1px solid ${C.border}`, borderRadius: 12, padding: '6px 14px 10px',
        }}>
          <FactorRow name="POC" max="2.0" rule="Distanza prezzo–POC del volume profile: più sei vicino al POC, più punti (idea di valore accettato dal mercato)." />
          <FactorRow name="Patterns" max="2.0" rule="Candlestick bullish rilevati sul titolo (bonus se presenti pattern di inversione/continuazione)." />
          <FactorRow name="RSI" max="1.0" rule="Fascia preferita 40–60 (equilibrio); 30–40 prende mezzo punto (possibile reversal); estreme scoraggiate in ingresso." />
          <FactorRow name="MACD" max="1.0" rule="Istogramma MACD positivo = momentum a favore." />
          <FactorRow name="EMA" max="1.5" rule="Allineamento price > EMA10 > EMA20 > EMA50 (pieno) oppure allineamento parziale sopra EMA20/50." />
          <FactorRow name="Volume" max="1.0" rule="Relative volume ≥ 1.5x rispetto alla media = partecipazione reale." />
          <FactorRow name="Sector" max="1.5" rule="Rank settoriale (top 3 / top 5). Se sector intelligence è disabilitata, il peso può essere azzerato." />
          <FactorRow name="Wyckoff" max="2.0" rule="Segnale strong_bullish / bullish (anche negativo se bearish). Cerca spring e fasi di accumulo." />
          <FactorRow name="Accum" max="1.0" rule="Accumulation score ≥70 pieno, ≥40 parziale — pressione di accumulo istituzionale proxy." />
          <FactorRow name="FVG" max="0.5" rule="Fair Value Gap bullish non riempiti sotto prezzo = supporto strutturale." />
          <FactorRow name="Range" max="0.5" rule="Posizione nel range: zona bassa (<30%) favorita per entry mean-reversion/swing." />
          <FactorRow name="Change" max="…" rule="Momentum di variazione recente (contribuito nel raw score)." />
          <FactorRow name="52wHigh" max="…" rule="Contestualizza vicinanza ai massimi annuali (evita inseguire estensioni cieche o valorizza strength)." />
          <FactorRow name="ML" max="2.5" rule="Predizione modello setup: WIN con score forte/medio aggiunge punti rilevanti al confluence." />
          <FactorRow name="Trend" max="…" rule="Componente trend/leadership quando disponibile nel contesto." />
          <FactorRow name="MTF" max="…" rule="Conferma multi-timeframe (daily/4H dove presente)." />
          <FactorRow name="POCShift" max="…" rule="Spostamento del Point of Control: migrazione del valore accettato." />
        </div>
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          Il raw score viene normalizzato rispetto a un massimo teorico (in codice ~25 con POC Shift / ML).
          Soglia <code>min_confluence</code> filtrante; il Learning può muoverla in modo limitato nel tempo.
          I candidati ricevono un <code>channel</code> e passano al Risk solo se superano i gate Alpha.
        </p>
      </Section>

      {/* MAX */}
      <Section id="max" title="5 · Max Strategy — structure engine" subtitle="Volume profile, piani di trade, shadow vs live" color={C.amber}>
        <p style={{ marginTop: 0 }}>
          Motore separato di market structure (non un generico buy-the-dip). Lavora su weekly/daily/4H:
          POC, value area, fasi, trigger e invalidation.
        </p>
        <div style={{
          background: C.card2, borderRadius: 10, padding: 12, border: `1px solid ${C.border}`,
          fontFamily: 'ui-monospace, monospace', fontSize: 11.5, color: C.text, lineHeight: 1.8,
        }}>
          ARMED → TRIGGERED → CONFIRMED_4H / CONFIRMED_DAILY / WAIT_RETEST
          → INVALIDATED · EXPIRED · CLOSED
        </div>
        <ul style={{ margin: '12px 0 0 18px' }}>
          <li><strong style={{ color: C.text }}>Shadow</strong>: il Risk costruisce decisioni WOULD_APPROVE / REDUCE / REJECT con size ipotetica, senza obbligo di eseguire.</li>
          <li><strong style={{ color: C.text }}>Live</strong>: solo se <code>max_live_enabled</code> e slot disponibili; entry tra trigger e maximum entry; regime non CRASH.</li>
        </ul>
      </Section>

      {/* RISK */}
      <Section id="risk" title="6 · Risk & capital engine" subtitle="Come viene autorizzato (o bloccato) ogni dollaro" color={C.red}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10, marginBottom: 12 }}>
          {[{
            t: 'Loss limits', d: 'Daily/weekly PnL e drawdown → status allowed / caution / reduced / stopped. In stopped: zero nuovi ingressi.',
          }, {
            t: 'DPS', d: 'Dynamic Position Sizing: moltiplicatore da R/R, ML score, confluence (range tipico ~0.5x–1.6x).',
          }, {
            t: 'Kelly frazionato', d: 'Da storico sell con pnl_pct (min trade count). Ridotto in volatilità HIGH/EXTREME.',
          }, {
            t: 'Portfolio constraints', d: 'Max posizioni, max per settore, R/R min (anche per canale), cash reserve, min notional.',
          }, {
            t: 'Metals sleeve', d: 'GLD+SLV combinati ≤ 10% equity. Clamp automatico della size se supera il room.',
          }, {
            t: 'Channel slots', d: 'MAX/TREND live contano slot dedicati se i flag sono ON — non consumano ciechi tutto il book ALPHA.',
          }].map((x) => (
            <div key={x.t} style={{ background: C.card2, borderRadius: 10, padding: 12, border: `1px solid ${C.border}` }}>
              <div style={{ color: C.red, fontWeight: 800, fontSize: 12, marginBottom: 4 }}>{x.t}</div>
              <div style={{ fontSize: 11.5 }}>{x.d}</div>
            </div>
          ))}
        </div>
        <div style={{
          background: '#180f0f', border: `1px solid ${C.red}44`, borderRadius: 10, padding: 12,
          fontFamily: 'ui-monospace, monospace', fontSize: 11.5, color: C.text,
        }}>
          size ≈ equity × %base × exposure_regime × loss_modifier × DPS × Kelly
          → poi min(available cash, max position, metals room) → reject se < min_notional
        </div>
      </Section>

      {/* LLM */}
      <Section id="llm" title="7 · Layer LLM" subtitle="Narrativa e reasoning — non execution" color={C.purple}>
        <p style={{ marginTop: 0 }}>
          Catena reale: <strong style={{ color: C.text }}>Gemini → Groq → Cerebras</strong>.
          Ogni provider ha modelli candidati; 404/model_not_found → modello successivo; 429 → provider esaurito per la giornata.
        </p>
        <ul style={{ margin: '0 0 0 18px' }}>
          <li><strong style={{ color: C.text }}>Desk Brief</strong>: 160–220 parole, italiano, stile PM. Fine pipeline + opzionale Telegram split.</li>
          <li><strong style={{ color: C.text }}>Fallback strutturato</strong> se tutti i provider falliscono (UI mai vuota).</li>
          <li><strong style={{ color: C.text }}>Non inviano ordini</strong>. Il capitale passa solo da Risk + Executor.</li>
        </ul>
      </Section>

      {/* OPS */}
      <Section id="ops" title="8 · Operatività 23/5 e metalli" subtitle="Sessione Alpaca e sleeve commodity" color={C.gold}>
        <p style={{ marginTop: 0 }}>
          Session helper su timezone <code>America/New_York</code>: overnight, pre-market, RTH, after-hours,
          maintenance ~20:00–21:00, chiusura weekend tipica Alpaca 23/5. Il positions-tick gira solo se sessione open.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong style={{ color: C.text }}>GLD / SLV</strong> entrano nel refresh stocks, compaiono come asset analizzabili,
          e sono vincolati al 10% equity combinato nel RiskManager. Non sostituiscono l’universo equity.
        </p>
      </Section>

      {/* LIMITS */}
      <Section id="limits" title="9 · Cosa state (o non state) comprando" subtitle="Disclosure per due diligence" color={C.pink}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 10 }}>
          <div style={{ background: '#0a1f14', border: `1px solid ${C.green}44`, borderRadius: 12, padding: 14 }}>
            <div style={{ color: C.green, fontWeight: 800, marginBottom: 6 }}>È</div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5 }}>
              <li>Software multi-agente di swing US equity</li>
              <li>Risk engine esplicito con clamp e stop di sistema</li>
              <li>Esecuzione paper Alpaca verificabile via API</li>
              <li>Shadow Max per misurare prima di scalare</li>
              <li>Audit trail trade + param history dove implementato</li>
            </ul>
          </div>
          <div style={{ background: '#1a1010', border: `1px solid ${C.red}44`, borderRadius: 12, padding: 14 }}>
            <div style={{ color: C.red, fontWeight: 800, marginBottom: 6 }}>Non è</div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5 }}>
              <li>Un fondo regolamentato</li>
              <li>Una garanzia di alpha vs SPY</li>
              <li>Un sistema con track record live auditato da terzi</li>
              <li>Un bot che “decide tutto con l’AI generativa”</li>
              <li>Immune a slippage, outage broker, o bug</li>
            </ul>
          </div>
        </div>
        <p style={{ marginBottom: 0, marginTop: 12 }}>
          I numeri di backtest interni (quando mostrati in Lab) restano <em>ipotesi di lavoro</em>:
          possibili bias di survivorship, costi incompleti, overlap train/test. Qualsiasi investimento reale
          richiederebbe paper prolungato, risk limits firmati e, idealmente, audit indipendente.
        </p>
      </Section>

      {/* FINAL STRIP */}
      <div style={{
        background: `linear-gradient(90deg, #0f172a, #1e1b4b)`,
        border: `1px solid #4c1d95`, borderRadius: 16, padding: 18, marginBottom: 8,
      }}>
        <div style={{ color: C.purple, fontWeight: 800, fontSize: 11, letterSpacing: 1 }}>BOTTOM LINE</div>
        <p style={{ margin: '8px 0 0', color: C.text, lineHeight: 1.7, fontSize: 13 }}>
          SwingLab è un sistema software che trasforma dati di mercato in candidati (Alpha/Max/Trend),
          li filtra con un risk engine quantitativo (DPS × Kelly × limiti di portafoglio), esegue su Alpaca paper
          e racconta il contesto con un Desk Brief LLM. Il valore da giudicare non è lo slogan: è la qualità del
          confluence, la disciplina del Risk, e la trasparenza su cosa è live, shadow o ancora gated.
        </p>
      </div>
    </div>
  );
}
