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

function FactorRow({ name, max, rule }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '92px 52px 1fr', gap: 8,
      padding: '8px 0', borderBottom: `1px solid ${C.border}`, alignItems: 'start',
    }}>
      <div style={{ color: C.cyan, fontWeight: 700, fontSize: 12 }}>{name}</div>
      <div style={{ color: C.amber, fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>{max}</div>
      <div style={{ color: C.muted, fontSize: 11.5, lineHeight: 1.45 }}>{rule}</div>
    </div>
  );
}

function AgentCard({ name, badge, color, does, not }) {
  return (
    <div style={{
      background: C.card2, borderRadius: 14, border: `1px solid ${C.border}`,
      borderLeft: `4px solid ${color}`, padding: 14, marginBottom: 10,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
        <span style={{ color, fontWeight: 800 }}>{name}</span>
        <Badge kind={badge} />
      </div>
      <div style={{ marginBottom: 6 }}><strong style={{ color: C.text }}>Fa:</strong> {does}</div>
      <div><strong style={{ color: C.dim }}>Non fa:</strong> {not}</div>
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
        <div style={{
          position: 'absolute', width: 220, height: 220, borderRadius: '50%',
          background: 'radial-gradient(circle,#7c3aed40,transparent 70%)',
          right: -60, top: -70, pointerEvents: 'none',
        }} />
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1.2 }}>
          SWINGLAB · MANUALE DI SISTEMA v6.1
        </div>
        <h1 style={{ margin: '10px 0 10px', color: C.text, fontSize: 25, lineHeight: 1.25 }}>
          Manuale operativo completo
        </h1>
        <p style={{ margin: 0, color: C.muted, lineHeight: 1.75, fontSize: 13, maxWidth: 720 }}>
          Documento tecnico basato sul codice di produzione (FastAPI + MongoDB + Alpaca + React).
          Descrive architettura, agenti, indicatori Alpha, risk engine, canali, LLM, operatività 23/5 e limiti.
          Ambiente attuale: <strong style={{ color: C.green }}>Alpaca paper</strong>.
          Se non leggi <strong style={{ color: C.cyan }}>v6.1</strong> → hard refresh.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {[['LIVE', 'esecuzione paper'], ['SHADOW', 'valuta senza comprare'], ['GATED', 'live solo con flag'], ['RISK', 'vincolo hard']].map(([k, t]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Badge kind={k} /><span style={{ color: C.dim, fontSize: 11 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>

      <Section title="1 · Chi fa cosa" subtitle="Un agente, un mandato. Nessuno fa il lavoro dell’altro." color={C.cyan} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Macro dice il regime. Alpha sceglie i titoli. Risk autorizza il capitale. Executor manda l’ordine.
          APM gestisce quello che è già aperto. Max è il canale della base: non compra un titolo già sui massimi.
        </p>
        <AgentsMap />
        <p style={{ marginBottom: 0, marginTop: 10, fontSize: 11.5, color: C.dim }}>
          Trascina i nodi se vuoi. Il flusso è da sinistra a destra, poi in gestione.
        </p>
      </Section>

      <Section title="2 · Pipeline di una run" subtitle="Dal contesto all’ordine" color={C.blue} defaultOpen>
        <p style={{ marginTop: 0 }}>
          I candidati nascono in Alpha. Il capitale si autorizza solo in Risk. Gli ordini partono dall’Executor.
          APM gestisce le posizioni aperte anche nel tick 23/5.
        </p>
        <PipelineMap />
        <p style={{ marginBottom: 0, marginTop: 10, fontSize: 11.5, color: C.dim }}>
          Suggerimento: su telefono usa pinch-to-zoom nella mappa; su desktop rotella + drag.
        </p>
      </Section>

      <Section title="3 · Stack applicativo" subtitle="Frontend → API → dati/broker → intelligence" color={C.blue} defaultOpen>
        <p style={{ marginTop: 0 }}>
          L’app è uno stack a strati. La UI non decide i trade: parla con l’API. L’API orchestra agenti,
          legge MongoDB, parla con Alpaca e (solo per il testo) con gli LLM.
        </p>
        <StackMap />
      </Section>

      <Section title="4 · Risk gate" subtitle="Da candidato a approved" color={C.red} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Nessun notional viene inviato al broker se uno dei gate fallisce. Metals: GLD+SLV combinati ≤ 10% equity.
        </p>
        <RiskMap />
      </Section>

      <Section title="5 · Perimetro reale del prodotto" color={C.gold} defaultOpen>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li><strong style={{ color: C.text }}>Universo:</strong> ~300 equity USA in 11 settori (mappa tipo XLK, XLF, XLV, XLI, XLY, XLP, XLE, XLU, XLB, XLC…). SPY/QQQ/IWM/RSP sono riferimenti macro e di relative strength, non il paniere primario di stock-picking.</li>
          <li><strong style={{ color: C.text }}>Metalli:</strong> GLD e SLV nello stesso pipeline dati/analisi, con sleeve Risk max 10% equity combinata.</li>
          <li><strong style={{ color: C.text }}>Broker:</strong> Alpaca paper. Buy in notional (size in $, fractional shares). Stop/target anche a livello software (APM/Executor).</li>
          <li><strong style={{ color: C.text }}>Sessione 23/5:</strong> timezone America/New_York — overnight, pre-market, RTH, after-hours, maintenance ~20:00–21:00 ET.</li>
          <li><strong style={{ color: C.text }}>Non è:</strong> fondo regolamentato, gestione capitale terzi, track record live auditato da terzi.</li>
        </ul>
      </Section>

      <Section title="6 · Pipeline dettagliata" color={C.blue} defaultOpen>
        <ol style={{ margin: 0, paddingLeft: 18 }}>
          <li><strong style={{ color: C.text }}>Alpaca snapshot</strong> — equity, cash, buying power, posizioni. Se Alpaca non risponde, la pipeline si interrompe.</li>
          <li><strong style={{ color: C.text }}>MacroAnalyst</strong> — market context: regime, confidence, exposure_multiplier, breadth, volatilità, leadership, rotazione, focus/avoid sectors, crash radar, bottom detector settoriale.</li>
          <li><strong style={{ color: C.text }}>AlphaStrategist</strong> — legge feature da MongoDB, calcola confluence, produce buy candidates e sell signals, assegna channel (ALPHA / MAX / TREND), integra ML e Max shadow.</li>
          <li><strong style={{ color: C.text }}>RiskManager</strong> — unica porta sul capitale: loss limits, max posizioni, max per settore, R/R min per canale, DPS × Kelly × regime, slot MAX/TREND, metals clamp, notional sizing → approved/rejected.</li>
          <li><strong style={{ color: C.text }}>APM</strong> — check urgenti (hard stop software) e gestione posizioni (scale-out / trailing).</li>
          <li><strong style={{ color: C.text }}>Executor</strong> — ordini notional, cancel BUY stale, reconcile pending, protezione ordini SL/TP esistenti.</li>
          <li><strong style={{ color: C.text }}>Desk Brief</strong> — testo PM 160–220 parole (LLM o fallback) + invio Telegram con split.</li>
        </ol>
        <p style={{ marginBottom: 0, marginTop: 12 }}>
          In parallelo: <strong style={{ color: C.text }}>data refresh</strong> aggiorna barre/feature dell’universo (+ GLD/SLV) con lock anti-doppio run.
          <strong style={{ color: C.text }}> Positions-tick</strong> (~15 min, se INTERNAL_SCHEDULER attivo) riesegue APM quando la sessione è open.
        </p>
      </Section>

      <Section title="7 · Agenti — mandati e confini" color={C.green} defaultOpen>
        <AgentCard name="MacroAnalyst" badge="LIVE" color={C.cyan}
          does="Classifica regime (con isteresi), leadership, flow settoriale, crash radar. Produce exposure_multiplier usato a valle."
          not="Non invia ordini. Non dimensiona le posizioni." />
        <AgentCard name="AlphaStrategist" badge="LIVE" color={C.blue}
          does="Confluence, candidati long, sell signals, canali. Max entra solo se la base è fatta, il prezzo è sopra il POC e non è sui massimi."
          not="Non autorizza il capitale. Non parla con Alpaca." />
        <AgentCard name="RiskManager" badge="RISK" color={C.red}
          does="Loss limits, vincoli di portafoglio, DPS, Kelly, slot canali, metals 10%, notional sizing, Max risk shadow."
          not="Non cerca alpha. In status stopped azzera i nuovi ingressi." />
        <AgentCard name="APM" badge="LIVE" color={C.green}
          does="Hard stop software, scale-out a livelli, trailing/tighten, gestione post-ingresso anche fuori sola RTH nel tick 23/5."
          not="Non apre nuove idee di alpha da zero." />
        <AgentCard name="Executor" badge="LIVE" color={C.amber}
          does="Traduce approved in ordini Alpaca, igiene pending/stale, log trade con channel di origine."
          not="Non riscrive le decisioni del Risk." />
        <p style={{ marginBottom: 0 }}>
          Stato condiviso via <strong style={{ color: C.text }}>SharedBrain / MongoDB</strong>.
          Dove implementato, <code>learn()</code> aggiorna parametri da outcome reali con limiti di variazione per ciclo e history per audit/rollback.
        </p>
      </Section>

      <Section title="8 · Alpha — indicatori e confluence" color={C.green} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Il data layer (<code>data_fetcher</code>) calcola feature tecniche per ticker. Alpha costruisce un
          <strong style={{ color: C.text }}> confluence score multi-fattore</strong> e filtra sotto soglia
          (<code>min_confluence</code>, tipica ~48 con floor).
        </p>

        <div style={{ color: C.text, fontWeight: 800, margin: '12px 0 6px' }}>Feature tecniche</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
          {['RSI', 'MACD histogram', 'EMA10', 'EMA20', 'EMA50', 'Relative volume', 'Volume Profile POC', 'VAH / VAL', 'ATR', 'Candlestick patterns', 'Wyckoff phase/signal', 'Accumulation score', 'FVG', 'Weekly trend', 'POC shift'].map((x) => (
            <Pill key={x} color={C.green}>{x}</Pill>
          ))}
        </div>

        <div style={{ color: C.text, fontWeight: 800, margin: '8px 0 6px' }}>Setup score (0–100)</div>
        <p style={{ marginTop: 0 }}>
          Funzione <code>calc_setup_score</code>: punti da allineamento EMA, RSI, MACD positivo, relative volume,
          distanza dal POC, strength settoriale, bonus pattern. Tipi:
          pullback_to_poc · breakout · ema_bounce · oversold_reversal · overbought_warning · neutral.
        </p>

        <div style={{ color: C.text, fontWeight: 800, margin: '12px 0 6px' }}>Fattori confluence (AlphaStrategist._calc_confluence)</div>
        <div style={{ background: C.card2, borderRadius: 14, border: `1px solid ${C.border}`, padding: '4px 14px 10px' }}>
          <FactorRow name="POC" max="+2.0" rule="Vicino al Point of Control del volume profile (valore accettato)." />
          <FactorRow name="Patterns" max="+2.0" rule="Candlestick bullish rilevati." />
          <FactorRow name="RSI" max="+1.0" rule="Fascia 40–60; 30–40 mezzo punto (possibile reversal)." />
          <FactorRow name="MACD" max="+1.0" rule="Istogramma positivo = momentum a favore." />
          <FactorRow name="EMA" max="+1.5" rule="price sopra EMA10 sopra EMA20 sopra EMA50 (pieno) o allineamento parziale." />
          <FactorRow name="Volume" max="+1.0" rule="Relative volume almeno 1.5x." />
          <FactorRow name="Sector" max="+1.5" rule="Rank settoriale top 3 / top 5 (peso azzerabile se sector intelligence off)." />
          <FactorRow name="Wyckoff" max="+2.0" rule="strong_bullish / bullish; penalità se bearish." />
          <FactorRow name="Accum" max="+1.0" rule="Accumulation score almeno 70 pieno, 40 parziale." />
          <FactorRow name="FVG" max="+0.5" rule="Fair Value Gap bullish non riempiti." />
          <FactorRow name="Range" max="+0.5" rule="Posizione bassa nel range (sotto 30%)." />
          <FactorRow name="ML" max="+2.5" rule="Predizione setup WIN con score medio/forte." />
          <FactorRow name="MTF / Trend / POCShift" max="var" rule="Conferme multi-timeframe e migrazione del POC." />
        </div>
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          Raw score normalizzato vs massimo teorico (~25 con ML/POC Shift). Solo sopra soglia → Risk.
        </p>
      </Section>

      <Section title="9 · Canali" color={C.amber} defaultOpen>
        <div style={{ display: 'grid', gap: 10 }}>
          {[
            ['ALPHA', 'LIVE', C.blue, 'Canale principale di stock-picking su pullback/setup multi-fattore (confluence). Usa gli slot residuali di portafoglio.'],
            ['MAX Strategy', 'LIVE', C.amber, 'Base dopo la discesa: prezzo fermo, momentum, volumi, shift POC, candela daily. Veto se è entro il 15% dai massimi. Lista e Telegram sulla stessa regola.'],
            ['TREND', 'GATED', C.purple, 'Leadership / trend-following. Live subordinato a trend_live_enabled e slot nel RiskManager.'],
            ['Crash Deploy', 'GATED', C.red, 'Path opzionale su stress estremo (Settings). Non è il default di stock-picking.'],
            ['METALS GLD/SLV', 'NEW', C.gold, 'Stesso pipeline dati/analisi. Vincolo di portafoglio: esposizione combinata max 10% equity.'],
          ].map(([n, b, c, d]) => (
            <div key={n} style={{
              background: C.card2, borderRadius: 14, padding: 14, border: `1px solid ${C.border}`,
              borderTop: `3px solid ${c}`, display: 'flex', justifyContent: 'space-between', gap: 10,
            }}>
              <div>
                <div style={{ color: c, fontWeight: 800 }}>{n}</div>
                <div style={{ fontSize: 12, marginTop: 4, lineHeight: 1.55 }}>{d}</div>
              </div>
              <Badge kind={b} />
            </div>
          ))}
        </div>
        <p style={{ marginBottom: 0, marginTop: 12 }}>
          <strong style={{ color: C.text }}>Punto critico:</strong> un canale acceso non compra da solo.
          Max compra solo se la base è completa e il prezzo non è sui massimi. Trend ha il suo interruttore e i suoi slot.
        </p>
      </Section>

      <Section title="10 · Max — la base" color={C.amber} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Max compra solo una base dopo una discesa. Non compra un titolo già sui massimi.
          Lista agenti e Telegram usano la stessa regola: se non è in lista, non parte l’alert.
        </p>
        <MaxMap />
        <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
          {[
            ['1 · Prezzo fermo', 'Niente nuovi minimi sulla gamba. La discesa si è arrestata.'],
            ['2 · Momentum', 'Il prezzo ha girato: sopra la media corta e sopra il minimo.'],
            ['3 · Base di volumi', 'Sul minimo si è scambiato volume. Non è un rimbalzo vuoto.'],
            ['4 · Shift del POC', 'Il punto di controllo sale rispetto alla discesa. Il valore si è spostato.'],
            ['5 · Candela daily', 'Verde, sopra la mensola della base, range decente, chiusura alta, volume sopra la media. È l’unica candela che dichiara la rottura.'],
          ].map(([t, d]) => (
            <div key={t} style={{ background: C.card2, borderRadius: 12, padding: '10px 12px', border: `1px solid ${C.border}` }}>
              <div style={{ color: C.amber, fontWeight: 800, fontSize: 13 }}>{t}</div>
              <div style={{ color: C.muted, fontSize: 12.5, marginTop: 3, lineHeight: 1.5 }}>{d}</div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 12 }}>
          <strong style={{ color: C.text }}>Veto sui massimi.</strong> Se il prezzo è entro il 15% dal massimo della gamba, non compra e non manda alert.
          Non conta dove sta nel range di dieci anni. Conta se è già su.
        </p>
        <p style={{ marginTop: 8 }}>
          <strong style={{ color: C.text }}>4h solo dopo.</strong> La rottura è daily. Il 4h non la dichiara.
          Se il daily ha rotto e il 4h è già rientrato sotto la mensola, l’ingresso aspetta. Se il 4h tiene, o non c’è, vale il daily.
        </p>
        <p style={{ marginBottom: 0 }}>
          La profondità della discesa non è un filtro. Una base pulita al 20% dal massimo è valida.
          I target sono i livelli del grafico: massimi precedenti, vecchio POC, ATH. Non un multiplo fisso dell’ATR.
        </p>
      </Section>

      <Section title="11 · RiskManager" color={C.red} defaultOpen>
        <ul style={{ margin: '0 0 12px 18px' }}>
          <li>Daily / weekly loss limit e drawdown → allowed · caution · reduced · <strong>stopped</strong></li>
          <li>Max posizioni aperte e max per settore</li>
          <li>R/R minimo (anche differenziabile per MAX/TREND)</li>
          <li>Cash reserve minima e buying power</li>
          <li>Sleeve metalli GLD+SLV max 10% equity (default)</li>
          <li>Slot live MAX/TREND se flag ON</li>
        </ul>
        <div style={{
          background: '#180f0f', border: `1px solid ${C.red}55`, borderRadius: 12, padding: 12,
          fontFamily: 'ui-monospace, monospace', fontSize: 11.5, color: C.text,
        }}>
          size ≈ equity × %base × exposure_regime × loss_modifier × DPS × Kelly
          → min(available cash, max position, metals room) → reject se sotto min_notional
        </div>
        <p style={{ marginBottom: 0, marginTop: 10 }}>
          <strong style={{ color: C.text }}>DPS</strong>: moltiplicatore da R/R, ML score, confluence (~0.5x–1.6x).
          <strong style={{ color: C.text }}> Kelly frazionato</strong>: da storico sell con pnl_pct (min trade count), ridotto in volatilità HIGH/EXTREME.
        </p>
      </Section>

      <Section title="12 · LLM" color={C.purple} defaultOpen>
        <p style={{ marginTop: 0 }}>
          Catena reale: <strong style={{ color: C.text }}>Gemini → Groq → Cerebras</strong>.
          Liste di modelli candidati; 404 → modello successivo; 429 → provider esaurito per la giornata.
        </p>
        <ul style={{ margin: '0 0 0 18px' }}>
          <li><strong style={{ color: C.text }}>Desk Brief</strong>: 160–220 parole, italiano, stile portfolio manager. Fine pipeline + Telegram split.</li>
          <li><strong style={{ color: C.text }}>Fallback strutturato</strong> se tutti i provider falliscono (UI mai vuota).</li>
          <li><strong style={{ color: C.text }}>Non inviano ordini</strong> e non sostituiscono il RiskManager.</li>
          <li>Cache/cooldown e fingerprint di contesto per evitare rigenerazioni inutili.</li>
        </ul>
      </Section>

      <Section title="13 · Dati e ML" color={C.cyan}>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li><strong style={{ color: C.text }}>Feature store:</strong> MongoDB (assets, bars, trades, pending orders, agent_state, SharedBrain).</li>
          <li><strong style={{ color: C.text }}>ML:</strong> predizioni setup e trend (versioning / promote / rollback). Entranon in DPS e ranking Alpha — non sono un ordine automatico standalone.</li>
          <li><strong style={{ color: C.text }}>Learning:</strong> <code>learn()</code> aggiorna soglie (es. min_confluence, comportamento uscite APM) con vincoli di variazione per ciclo e param-history per audit/rollback.</li>
        </ul>
      </Section>

      <Section title="14 · Backtest interni" color={C.purple}>
        <p style={{ marginTop: 0 }}>
          Numeri dal Backtest Lab interno. Non sono performance live certificate.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ color: C.dim }}>
                {['Periodo', 'SwingLab', 'SPY', 'Alpha', 'Sharpe (SPY)', 'Max DD (SPY)'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody style={{ color: C.text }}>
              {[
                ['750g', '+85,5%', '+79,5%', '+6,0', '1,59 (1,40)', '16,8% (19,0%)'],
                ['360g', '+42,6%', '+39,7%', '+2,9', '2,24 (1,97)', '6,6% (9,1%)'],
                ['180g', '+20,4%', '+15,1%', '+5,3', '2,24 (1,59)', '5,5% (9,1%)'],
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell} style={{ padding: '6px 8px', borderBottom: `1px solid ${C.border}` }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginBottom: 0, marginTop: 10, fontSize: 11.5, color: C.dim }}>
          Limiti: possibili bias, costi incompleti, overlap parametri/dati, survivorship. Trattare come ipotesi di lavoro.
        </p>
      </Section>

      <Section title="15 · Stato delle componenti" color={C.dim} defaultOpen>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ color: C.dim }}>
                {['Componente', 'Stato', 'Nota'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody style={{ color: C.text }}>
              {[
                ['Pipeline Macro→Alpha→Risk→APM→Executor', 'LIVE', 'Path principale'],
                ['Positions tick 23/5', 'LIVE', 'Se INTERNAL_SCHEDULER=1'],
                ['Desk Brief + Telegram', 'LIVE', 'LLM multi-provider + fallback'],
                ['Risk DPS+Kelly+metalli 10%', 'LIVE', 'Gate di capitale'],
                ['Max structure + shadow', 'LIVE', 'Calcolo piani'],
                ['Max esecuzione live', 'GATED', 'max_live_enabled + slot'],
                ['Trend live', 'GATED', 'trend_live_enabled + slot'],
                ['Universo ~300 + GLD/SLV', 'LIVE', 'Refresh stocks'],
                ['Backtest Lab', 'INTERNAL', 'Ricerca, non marketing'],
                ['Capitale terzi', 'NO', 'Fuori perimetro'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td style={{ padding: '6px 8px', borderBottom: `1px solid ${C.border}` }}>{row[0]}</td>
                  <td style={{ padding: '6px 8px', borderBottom: `1px solid ${C.border}` }}><Badge kind={row[1]} /></td>
                  <td style={{ padding: '6px 8px', borderBottom: `1px solid ${C.border}`, color: C.muted }}>{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="16 · Cosa mettere in discussione" color={C.pink} defaultOpen>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>Paper ≠ live: slippage, reject, liquidità cambiano fuori dal paper.</li>
          <li>LLM di terzi: solo layer narrativo, ma soggetto a quote/rate-limit.</li>
          <li>Hosting Render + job ibridi (cron dati + loop in-process): robustezza da monitorare.</li>
          <li>MAX/TREND live vanno scalati solo con evidenza shadow + slot limitati.</li>
          <li>Nessun audit esterno indipendente su PnL e qualità del backtest.</li>
          <li>Concentrazione operativa: un account Alpaca, un operatore di sistema.</li>
        </ul>
      </Section>

      <div style={{
        background: 'linear-gradient(120deg,#0f172a,#1e1b4b)',
        border: '1px solid #6d28d9', borderRadius: 18, padding: 18,
      }}>
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1 }}>BOTTOM LINE</div>
        <p style={{ margin: '8px 0 0', color: C.text, lineHeight: 1.7, fontSize: 13 }}>
          SwingLab è un sistema software multi-agente di swing trading US equity: contesto macro quantitativo,
          stock-picking multi-canale con confluence esplicita, risk engine (DPS×Kelly×limiti di portafoglio),
          gestione posizioni 23/5 ed un layer LLM solo narrativo. Oggi in produzione su Alpaca paper.
          Il giudizio sta sulla disciplina del Risk e sulla qualità del segnale — non sullo slogan.
        </p>
      </div>
    </div>
  );
}
