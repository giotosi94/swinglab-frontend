import React, { useState } from 'react';
import { PipelineMap, AgentsMap, MaxMap, StackMap, RiskMap } from './SystemMaps';

const C = {
  card: '#0b1220', card2: '#0f172a', border: '#1e293b', text: '#f1f5f9',
  muted: '#94a3b8', dim: '#64748b', cyan: '#22d3ee', blue: '#3b82f6',
  green: '#22c55e', amber: '#f59e0b', red: '#ef4444', purple: '#a78bfa',
  pink: '#ec4899', gold: '#eab308',
};

const badgeColor = {
  LIVE: C.green, SHADOW: C.amber, GATED: C.purple, BACKTEST: '#818cf8',
  RISK: C.red, NEW: C.cyan, OFF: C.dim, INTERNAL: '#64748b',
};

function Badge({ kind }) {
  const color = badgeColor[kind] || C.dim;
  return (
    <span style={{
      fontSize: 9, fontWeight: 800, letterSpacing: 0.4, padding: '2px 8px',
      borderRadius: 999, color, background: `${color}20`, border: `1px solid ${color}55`,
      whiteSpace: 'nowrap',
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

function Section({ title, subtitle, color = C.blue, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 18,
      marginBottom: 14, overflow: 'hidden',
      boxShadow: '0 12px 40px rgba(0,0,0,0.22)',
    }}>
      <button type="button" onClick={() => setOpen((v) => !v)} style={{
        width: '100%', textAlign: 'left', background: 'transparent', border: 'none',
        cursor: 'pointer', padding: '15px 16px', display: 'flex', alignItems: 'center',
        gap: 12, borderBottom: open ? `1px solid ${C.border}` : 'none',
      }}>
        <div style={{ width: 10, height: 10, borderRadius: 99, background: color, boxShadow: `0 0 12px ${color}`, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ color: C.text, fontWeight: 800, fontSize: 14.5 }}>{title}</div>
          {subtitle && <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>{subtitle}</div>}
        </div>
        <span style={{ color: C.dim, fontSize: 11 }}>{open ? 'chiudi' : 'apri'}</span>
      </button>
      {open && (
        <div style={{ padding: '12px 16px 18px', color: C.muted, fontSize: 12.5, lineHeight: 1.75 }}>
          {children}
        </div>
      )}
    </section>
  );
}

function Step({ n, title, color, children }) {
  return (
    <div style={{
      background: C.card2, border: `1px solid ${C.border}`, borderRadius: 16,
      padding: 16, marginBottom: 10, borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 10, background: color, color: '#0b1220',
          fontWeight: 900, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{n}</div>
        <div style={{ color: C.text, fontWeight: 800, fontSize: 14 }}>{title}</div>
      </div>
      <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.65 }}>{children}</div>
    </div>
  );
}

export default function Guide() {
  return (
    <div style={{ maxWidth: 920, margin: '0 auto', paddingBottom: 40 }}>
      <div style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(145deg,#0f172a 0%,#1e1b4b 45%,#0b1220 100%)',
        border: '1px solid #6d28d9', borderRadius: 22, padding: 24, marginBottom: 16,
      }}>
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1.2 }}>
          SWINGLAB · COME FUNZIONA
        </div>
        <h1 style={{ margin: '10px 0 10px', color: C.text, fontSize: 26, lineHeight: 1.2 }}>
          Dal mandato al ledger
        </h1>
        <p style={{ margin: 0, color: C.muted, lineHeight: 1.7, fontSize: 13.5, maxWidth: 680 }}>
          Cinque passi. Il regime decide se si opera. Gli agenti propongono. Il risk taglia a quello che c'è sul conto. L'executor compra.
        </p>
      </div>

      <Step n="01" title="Mandato" color={C.blue}>
        Il macro legge SPY, Nasdaq, settori, future, metalli. Produce un regime: BULL, NEUTRAL, BEAR, CRASH. Sopra c'è l'HMM a tre stati su SPY: range, trend, alta volatilità. Il gate è aperto solo in trend. In range o alta vol, Max e Trend passano solo i settori in focus o in inflow. Alpha non si ferma.
      </Step>

      <Step n="02" title="Agenti" color={C.purple}>
        <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
          {[
            ['MAX', C.amber, 'Basi dopo una discesa. Prezzo fermo, accumulo, shift POC, candela di rottura. Non compra sui massimi.'],
            ['TREND', C.purple, 'Titoli forti, sopra le medie, relative strength. Stessa regola del gate.'],
            ['ALPHA', C.blue, 'Scanner generale. Confluence su RSI, EMA, volume, Wyckoff, POC. Mostra, non blocca.'],
            ['SHORT', C.red, 'Metalli e indici. Max short + macro dump. Slot separati.'],
          ].map(([name, color, text]) => (
            <div key={name} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ color, fontWeight: 800, minWidth: 64 }}>{name}</div>
              <div>{text}</div>
            </div>
          ))}
        </div>
      </Step>

      <Step n="03" title="Portfolio" color={C.green}>
        I candidati arrivano con prezzo, stop, target, settore, score. Max ordina per qualità del rebound e score. Trend per relative strength. Alpha per confluence. Nessun tetto di numero. I canali si sommano.
      </Step>

      <Step n="04" title="Risk" color={C.amber}>
        L'unico limite è il cash. Il risk parte dal buying power, toglie il 10% di riserva, e scala a ogni trade. Se un trade non ci sta, lo riduce. Se è sotto il minimo, lo scarta. Slot, settori e posizioni sono a 999. Non bloccano. I loss limit e il drawdown restano.
      </Step>

      <Step n="05" title="Execution" color={C.cyan}>
        L'executor manda gli ordini ad Alpaca in notional. Se il mercato è chiuso, l'ordine resta in coda e parte all'apertura. Telegram riceve il fill quando è eseguito. Le posizioni aperte non vengono toccate dal gate. Solo i nuovi ingressi.
      </Step>

      <Section title="Agenti in dettaglio" color={C.purple} defaultOpen>
        <AgentsMap />
        <div style={{ marginTop: 14 }}>
          <div style={{ color: C.text, fontWeight: 800, marginBottom: 8 }}>Max — la base</div>
          <MaxMap />
          <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
            {[
              ['1 · Prezzo fermo', 'Niente nuovi minimi sulla gamba. La discesa si è arrestata.'],
              ['2 · Accumulo', 'Volumi che costruiscono un bottom. Shift del POC, non nella stessa area.'],
              ['3 · Candela di rottura', 'Daily che conferma. Il timeframe è quello della stock.'],
              ['4 · Non sui massimi', 'Se è già salito di brutto, non entra. Il veto è sul prezzo, non sulla profondità.'],
            ].map(([t, d]) => (
              <div key={t} style={{ display: 'flex', gap: 8 }}>
                <div style={{ color: C.amber, fontWeight: 700, minWidth: 140 }}>{t}</div>
                <div>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Risk e cash" color={C.red} defaultOpen>
        <RiskMap />
        <div style={{
          background: '#180f0f', border: `1px solid ${C.red}55`, borderRadius: 12, padding: 12,
          fontFamily: 'ui-monospace, monospace', fontSize: 11.5, color: C.text, marginTop: 12,
        }}>
          remaining = buying_power − riserva − già approvato<br />
          se notional > remaining → riduci o scarta<br />
          slot / settori / posizioni = 999
        </div>
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          DPS e Kelly restano. Moltiplicano la size, non il permesso. Il permesso è il cash.
        </p>
      </Section>

      <Section title="HMM gate" color={C.cyan} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Tre stati su SPY, imparati dalle barre. Range, trend, alta volatilità. Nominati dalla vol che ha trovato. Non dice se sale o scende. Dice se il mercato è nello stato in cui un setup di swing ha il diritto di esistere.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <Pill color={C.green}>trend · gate aperto</Pill>
          <Pill color={C.amber}>range · solo settori focus/inflow</Pill>
          <Pill color={C.red}>alta vol · solo settori focus/inflow</Pill>
        </div>
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          Alpha non viene bloccato. Continua a mostrare. Le posizioni aperte non vengono chiuse dal gate.
        </p>
      </Section>

      <Section title="Canali" color={C.amber}>
        <div style={{ display: 'grid', gap: 8 }}>
          {[
            ['MAX', 'LIVE', C.amber, 'Basi. Live. Nessun tetto di slot.'],
            ['TREND', 'GATED', C.purple, 'Leadership. Acceso da flag. Stesso gate HMM.'],
            ['ALPHA', 'LIVE', C.blue, 'Scanner. Mostra tutto. Non blocca.'],
            ['SHORT', 'LIVE', C.red, 'Metalli e indici. Slot separati, ora a 999.'],
            ['METALS', 'LIVE', C.gold, 'GLD/SLV. Sleeve al 10% equity.'],
          ].map(([n, b, c, d]) => (
            <div key={n} style={{
              background: C.card2, borderRadius: 12, padding: 12, border: `1px solid ${C.border}`,
              borderTop: `3px solid ${c}`, display: 'flex', justifyContent: 'space-between', gap: 10,
            }}>
              <div>
                <div style={{ color: c, fontWeight: 800 }}>{n}</div>
                <div style={{ fontSize: 12, marginTop: 2 }}>{d}</div>
              </div>
              <Badge kind={b} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Stack" color={C.dim}>
        <StackMap />
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          FastAPI + MongoDB + Alpaca + React. LLM: Gemini → Groq → Cerebras. Non mandano ordini. Il brief è in italiano, 160–220 parole.
        </p>
      </Section>
    </div>
  );
}
