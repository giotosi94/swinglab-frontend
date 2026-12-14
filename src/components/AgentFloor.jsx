import React from 'react';

const C = {
  text: '#f8fafc',
  muted: '#94a3b8',
  dim: '#64748b',
  line: 'rgba(148,163,184,0.18)',
};

function shown(block) {
  const n = Number(block?.evaluated || 0);
  if (!n) return null;
  return {
    hit: block.hit_rate,
    avg: block.avg_forward_return,
    n,
    t1: block.t1_hit_rate,
  };
}

function Stat({ label, value, hint, color }) {
  return (
    <div style={{
      background: 'rgba(15,23,42,0.72)',
      border: '1px solid rgba(148,163,184,0.16)',
      borderRadius: 16,
      padding: '14px 16px',
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{ color: C.dim, fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase', minHeight: 16 }}>{label}</div>
      <div style={{
        color: color || C.text,
        fontSize: 28,
        fontWeight: 700,
        marginTop: 8,
        letterSpacing: -0.4,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
      }}>{value}</div>
      <div style={{ color: C.muted, fontSize: 12, marginTop: 8, lineHeight: 1.4, minHeight: 34 }}>{hint || ''}</div>
    </div>
  );
}

export default function AgentFloor({
  perf,
  busy,
  onRecalc,
  onRefresh,
  steps = {},
  regime,
  armed = 0,
  ready = 0,
  waiting = 0,
  rejected = 0,
  guardrail,
  apmActions,
  lastRun,
  onOpen,
}) {
  const macro = shown(perf?.macro);
  const max = shown(perf?.max);
  const wr = guardrail?.baseline?.win_rate;

  const stages = [
    {
      id: 'macro_analyst',
      name: 'Macro',
      text: 'Legge indici, settori e volatilità. Decide il regime e quanta size è ammessa.',
      score: macro ? `${macro.hit}%` : '—',
      hint: macro
        ? `Ha azzeccato il regime ${macro.hit} volte su 100. Dopo, SPY ha fatto ${macro.avg}%.`
        : 'Ancora nessuna lettura chiusa. Non è uno zero: il conto non è stato fatto.',
      color: '#38bdf8',
    },
    {
      id: 'alpha_strategist',
      name: 'Alpha',
      text: 'Sceglie i titoli e il canale. Max, Trend e Short nascono qui, non sono agenti a parte.',
      score: macro ? `${ready + armed}` : String(ready + armed),
      hint: `${ready} da comprare subito, ${armed} armati, ${waiting} in attesa, ${rejected} scartati. Max è un canale di Alpha.`,
      color: '#34d399',
    },
    {
      id: 'risk_manager',
      name: 'Risk',
      text: 'Unica porta sul capitale. Se dice no, l’ordine non esiste.',
      score: regime || '—',
      hint: 'Controlla slot, settore, rapporto rischio/rendimento e la size. Il regime di Macro gli dice quanto può osare.',
      color: '#fbbf24',
    },
    {
      id: 'adaptive_position_manager',
      name: 'APM',
      text: 'Sulle posizioni aperte tiene lo stop e vende T1, T2 e T3.',
      score: apmActions == null ? '—' : String(apmActions),
      hint: 'Le mosse degli ultimi 7 giorni, stop esclusi. PRESO sulla card è una sua vendita.',
      color: '#c084fc',
    },
    {
      id: 'executor',
      name: 'Executor',
      text: 'Manda l’ordine ad Alpaca e scrive chi ha comprato. Senza il canale, la card non può dire Max.',
      score: steps.executor === 'ok' ? 'OK' : (steps.executor || '—'),
      hint: lastRun ? `Ultimo giro ${lastRun}.` : 'Nessun giro registrato.',
      color: '#fb923c',
    },
  ];

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 22,
        padding: '22px 22px 18px',
        background: 'radial-gradient(900px 280px at 0% 0%, rgba(56,189,248,0.16), transparent 55%), linear-gradient(160deg, #0b1220 0%, #111827 60%, #0f172a 100%)',
        border: '1px solid rgba(148,163,184,0.16)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ maxWidth: 680 }}>
            <div style={{ color: '#7dd3fc', fontSize: 11, fontWeight: 800, letterSpacing: 1.4 }}>FLUSSO</div>
            <h2 style={{ margin: '8px 0 8px', fontSize: 28, letterSpacing: -0.6, color: C.text }}>Un giro, cinque mani</h2>
            <p style={{ margin: 0, color: C.muted, fontSize: 14, lineHeight: 1.6 }}>
              Macro legge. Alpha sceglie. Risk autorizza. APM gestisce ciò che è aperto. Executor esegue.
              Nessuno dei cinque compra se il precedente ha detto no.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onRefresh}
              style={{
                background: 'transparent',
                color: C.muted,
                border: '1px solid rgba(148,163,184,0.25)',
                borderRadius: 999,
                padding: '10px 16px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Aggiorna
            </button>
            <button
              type="button"
              onClick={onRecalc}
              disabled={busy}
              style={{
                background: 'transparent',
                color: C.text,
                border: '1px solid rgba(125,211,252,0.45)',
                borderRadius: 999,
                padding: '10px 16px',
                cursor: busy ? 'wait' : 'pointer',
                fontWeight: 700,
              }}
            >
              {busy ? 'Sto calcolando…' : 'Ricalcola i 90 giorni'}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginTop: 18 }}>
          <Stat
            label="Macro"
            value={macro ? `${macro.hit}%` : '—'}
            hint={macro ? `${macro.n} letture di regime` : 'Hit rate del regime, non ancora calcolato'}
            color={macro && macro.hit >= 50 ? '#34d399' : '#f8fafc'}
          />
          <Stat
            label="Max"
            value={max ? `${max.hit}%` : '—'}
            hint={max ? `T1 preso ${max.t1 ?? '—'}% · ${max.n} piani` : 'Hit rate dei piani Max, non ancora calcolato'}
            color={max && max.hit >= 50 ? '#34d399' : '#f8fafc'}
          />
          <Stat
            label="Alpha"
            value={wr == null ? '—' : `${wr}%`}
            hint="Win rate di base, prima che il learning muova le soglie"
          />
          <Stat
            label="APM"
            value={apmActions == null ? '—' : String(apmActions)}
            hint="Azioni vere negli ultimi 7 giorni"
            color="#c084fc"
          />
        </div>
        {(perf?.executed?.books || []).length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ color: C.muted, fontSize: 11, fontWeight: 800, letterSpacing: 1.2, marginBottom: 8 }}>OPERAZIONI CHIUSE</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
              {perf.executed.books.map((book) => (
                <div key={book.agent} style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(148,163,184,0.16)', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>{book.agent || 'N/D'}</div>
                  <div style={{ color: book.win_rate >= 50 ? '#34d399' : '#f87171', fontWeight: 800, fontSize: 16, marginTop: 4 }}>{book.win_rate}%</div>
                  <div style={{ color: C.muted, fontSize: 11, marginTop: 4 }}>{book.trades} trade · medio {book.avg_pnl_pct}% · {book.total_pnl_dollar >= 0 ? '+' : ''}${book.total_pnl_dollar}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gap: 0, marginTop: 14 }}>
        {stages.map((stage, index) => {
          const status = steps[stage.id] || '—';
          const ok = status === 'ok';
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onOpen(stage.id)}
              style={{
                display: 'grid',
                gridTemplateColumns: '52px minmax(0, 1fr)',
                gap: 12,
                textAlign: 'left',
                background: 'transparent',
                border: 0,
                padding: 0,
                cursor: 'pointer',
                color: 'inherit',
                alignItems: 'stretch',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  display: 'grid',
                  placeItems: 'center',
                  color: stage.color,
                  background: `${stage.color}18`,
                  border: `1px solid ${stage.color}55`,
                  fontWeight: 800,
                }}>{String(index + 1).padStart(2, '0')}</div>
                {index < stages.length - 1 && <div style={{ width: 1, flex: 1, minHeight: 28, background: C.line }} />}
              </div>
              <div style={{
                background: '#0f172a',
                border: '1px solid rgba(148,163,184,0.14)',
                borderRadius: 18,
                padding: '14px 16px',
                marginBottom: 10,
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) 84px',
                columnGap: 12,
                alignItems: 'center',
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}>
                    <div style={{ color: C.text, fontSize: 18, fontWeight: 700 }}>{stage.name}</div>
                    <div style={{ color: ok ? '#34d399' : C.muted, fontSize: 11, fontWeight: 800 }}>{ok ? 'IN LINEA' : String(status).toUpperCase()}</div>
                  </div>
                  <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>{stage.text}</div>
                  <div style={{ color: C.dim, fontSize: 12, lineHeight: 1.45, marginTop: 8 }}>{stage.hint}</div>
                </div>
                <div style={{
                  color: stage.color,
                  fontSize: 22,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  textAlign: 'right',
                }}>{stage.score}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
