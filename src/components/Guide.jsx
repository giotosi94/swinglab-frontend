import React from 'react';

const C = {
  bg: '#070b14', card: '#0c1220', card2: '#111827', border: '#1e293b',
  text: '#f8fafc', muted: '#94a3b8', dim: '#64748b',
  blue: '#3b82f6', purple: '#8b5cf6', green: '#22c55e', amber: '#f59e0b',
  red: '#ef4444', cyan: '#22d3ee', gold: '#eab308',
};

function FlowStep({ n, title, color, items }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 16,
      padding: 16, flex: 1, minWidth: 200,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, background: color, color: '#0b1220',
          fontWeight: 900, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{n}</div>
        <div style={{ color: C.text, fontWeight: 800, fontSize: 15 }}>{title}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {items.map((item, i) => (
          <div key={i} style={{
            background: C.card2, borderRadius: 8, padding: '8px 10px',
            fontSize: 12, color: C.muted, borderLeft: `3px solid ${color}`,
          }}>{item}</div>
        ))}
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', color: C.dim, fontSize: 20, padding: '0 4px',
    }}>→</div>
  );
}

function StaticFlow() {
  const steps = [
    { n: '01', title: 'Mandato', color: C.blue, items: ['Regime: BULL / NEUTRAL / BEAR / CRASH', 'HMM su SPY: range · trend · alta vol', 'Gate aperto solo in trend'] },
    { n: '02', title: 'Agenti', color: C.purple, items: ['MAX: basi dopo discesa', 'TREND: titoli forti', 'ALPHA: scanner', 'SHORT: metalli e indici'] },
    { n: '03', title: 'Portfolio', color: C.green, items: ['Candidati con prezzo, stop, target', 'Nessun tetto di numero', 'I canali si sommano'] },
    { n: '04', title: 'Risk', color: C.amber, items: ['Unico limite: il cash', 'Riserva 10%', 'Se non ci sta, riduce o scarta'] },
    { n: '05', title: 'Execution', color: C.cyan, items: ['Ordini in notional ad Alpaca', 'Se chiuso, parte all\'apertura', 'Telegram al fill'] },
  ];
  return (
    <div style={{
      display: 'flex', alignItems: 'stretch', gap: 8, overflowX: 'auto',
      padding: '8px 0', marginBottom: 20,
    }}>
      {steps.map((s, i) => (
        <React.Fragment key={s.n}>
          <FlowStep {...s} />
          {i < steps.length - 1 && <Arrow />}
        </React.Fragment>
      ))}
    </div>
  );
}

function AgentCard({ name, color, does, not }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
      borderTop: `3px solid ${color}`, padding: 14,
    }}>
      <div style={{ color, fontWeight: 800, fontSize: 14, marginBottom: 8 }}>{name}</div>
      <div style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}><strong style={{ color: C.text }}>Fa:</strong> {does}</div>
      <div style={{ fontSize: 12, color: C.dim }}><strong>Non fa:</strong> {not}</div>
    </div>
  );
}

function StaticAgents() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
      <AgentCard name="MAX" color={C.amber} does="Basi dopo una discesa. Prezzo fermo, accumulo, shift POC, candela di rottura." not="Non compra sui massimi. Non entra se il gate è chiuso e il settore non spinge." />
      <AgentCard name="TREND" color={C.purple} does="Titoli forti, sopra le medie, relative strength." not="Non entra se il gate è chiuso e il settore non è in focus." />
      <AgentCard name="ALPHA" color={C.blue} does="Scanner generale. Confluence su RSI, EMA, volume, Wyckoff, POC." not="Non blocca. Mostra tutto." />
      <AgentCard name="SHORT" color={C.red} does="Metalli e indici. Max short + macro dump." not="Non tocca i long. Slot separati." />
    </div>
  );
}

function StaticMax() {
  const steps = [
    { n: '1', t: 'Prezzo fermo', d: 'Niente nuovi minimi sulla gamba. La discesa si è arrestata.' },
    { n: '2', t: 'Accumulo', d: 'Volumi che costruiscono un bottom. Shift del POC, non nella stessa area.' },
    { n: '3', t: 'Candela di rottura', d: 'Daily che conferma. Il timeframe è quello della stock.' },
    { n: '4', t: 'Non sui massimi', d: 'Se è già salito di brutto, non entra. Il veto è sul prezzo.' },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
      {steps.map((s) => (
        <div key={s.n} style={{
          background: C.card2, borderRadius: 12, padding: 12, borderLeft: `3px solid ${C.amber}`,
        }}>
          <div style={{ color: C.amber, fontWeight: 800, fontSize: 13 }}>{s.n} · {s.t}</div>
          <div style={{ color: C.muted, fontSize: 11.5, marginTop: 4 }}>{s.d}</div>
        </div>
      ))}
    </div>
  );
}

function StaticRisk() {
  return (
    <div style={{
      background: C.card2, borderRadius: 14, padding: 16, border: `1px solid ${C.border}`,
      fontFamily: 'ui-monospace, monospace', fontSize: 12, color: C.text, lineHeight: 1.8,
    }}>
      <div>remaining = buying_power − riserva 10% − già approvato</div>
      <div>se notional > remaining → riduci al restante</div>
      <div>se restante < minimo → scarta</div>
      <div style={{ color: C.dim, marginTop: 8 }}>slot / settori / posizioni = 999 · non bloccano</div>
    </div>
  );
}

function StaticHMM() {
  const states = [
    { name: 'trend', color: C.green, gate: 'aperto', note: 'Max e Trend lavorano normali' },
    { name: 'range', color: C.amber, gate: 'chiuso', note: 'Solo settori in focus o inflow' },
    { name: 'alta vol', color: C.red, gate: 'chiuso', note: 'Solo settori in focus o inflow' },
  ];
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {states.map((s) => (
        <div key={s.name} style={{
          background: C.card2, borderRadius: 12, padding: 14, flex: 1, minWidth: 180,
          borderTop: `3px solid ${s.color}`,
        }}>
          <div style={{ color: s.color, fontWeight: 800 }}>{s.name}</div>
          <div style={{ color: C.text, fontSize: 12, marginTop: 4 }}>gate {s.gate}</div>
          <div style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>{s.note}</div>
        </div>
      ))}
    </div>
  );
}

export default function Guide() {
  return (
    <div style={{ maxWidth: 960, margin: '0 auto', paddingBottom: 40, color: C.muted }}>
      <div style={{
        background: `linear-gradient(145deg, ${C.card} 0%, #1e1b4b 50%, ${C.bg} 100%)`,
        border: `1px solid ${C.purple}55`, borderRadius: 20, padding: 24, marginBottom: 20,
      }}>
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1.2 }}>SWINGLAB</div>
        <h1 style={{ margin: '8px 0', color: C.text, fontSize: 28 }}>Come funziona</h1>
        <p style={{ margin: 0, fontSize: 14, maxWidth: 640 }}>
          Cinque passi. Il regime decide se si opera. Gli agenti propongono. Il risk taglia a quello che c'è sul conto. L'executor compra.
        </p>
      </div>

      <StaticFlow />

      <div style={{ marginTop: 24 }}>
        <h2 style={{ color: C.text, fontSize: 18, marginBottom: 12 }}>Agenti</h2>
        <StaticAgents />
      </div>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ color: C.text, fontSize: 18, marginBottom: 12 }}>Max — la base</h2>
        <StaticMax />
      </div>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ color: C.text, fontSize: 18, marginBottom: 12 }}>Risk</h2>
        <StaticRisk />
      </div>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ color: C.text, fontSize: 18, marginBottom: 12 }}>HMM gate</h2>
        <StaticHMM />
        <p style={{ marginTop: 10, fontSize: 12 }}>
          Alpha non viene bloccato. Continua a mostrare. Le posizioni aperte non vengono chiuse dal gate.
        </p>
      </div>

      <div style={{ marginTop: 24, fontSize: 12, color: C.dim }}>
        FastAPI + MongoDB + Alpaca + React. LLM: Gemini → Groq → Cerebras. Non mandano ordini.
      </div>
    </div>
  );
}
