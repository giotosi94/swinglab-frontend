import React from 'react';

const box = {
  background: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: 12,
  padding: 18,
  marginBottom: 16,
};

function Section({ title, color = '#334155', children }) {
  return (
    <section style={{ ...box, borderLeft: `4px solid ${color}` }}>
      <h3 style={{ margin: '0 0 12px', color: '#f1f5f9' }}>{title}</h3>
      <div style={{ color: '#cbd5e1', fontSize: 12.5, lineHeight: 1.75 }}>{children}</div>
    </section>
  );
}

function Cards({ items }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
      {items.map((item) => (
        <div
          key={item.title}
          style={{
            background: '#111827',
            border: '1px solid #1e293b',
            borderTop: `3px solid ${item.color}`,
            borderRadius: 9,
            padding: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 5 }}>
            <span style={{ color: item.color, fontWeight: 800 }}>{item.title}</span>
            {item.badge && <Badge kind={item.badge} />}
          </div>
          <div style={{ color: '#94a3b8', fontSize: 11.5, lineHeight: 1.6 }}>{item.text}</div>
        </div>
      ))}
    </div>
  );
}

const BADGES = {
  LIVE: '#22c55e',
  OFF: '#64748b',
  BACKTEST: '#a78bfa',
  SHADOW: '#f59e0b',
  NEW: '#38bdf8',
  RISK: '#ef4444',
};

function Badge({ kind }) {
  const color = BADGES[kind] || '#64748b';
  return (
    <span
      style={{
        fontSize: 9.5,
        fontWeight: 800,
        padding: '2px 7px',
        borderRadius: 999,
        color,
        background: `${color}1a`,
        border: `1px solid ${color}55`,
      }}
    >
      {kind}
    </span>
  );
}

function Table({ head, rows }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr>
            {head.map((h) => (
              <th
                key={h}
                style={{
                  textAlign: 'left',
                  color: '#94a3b8',
                  fontWeight: 700,
                  padding: '6px 8px',
                  borderBottom: '1px solid #1e293b',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((cell, i) => (
                <td key={i} style={{ padding: '6px 8px', borderBottom: '1px solid #111827', color: '#e2e8f0' }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Guide() {
  return (
    <div>
      <div
        style={{
          background: 'linear-gradient(135deg,#1e1b4b,#0f172a)',
          border: '1px solid #4c1d95',
          borderRadius: 16,
          padding: 28,
          marginBottom: 18,
        }}
      >
        <div style={{ color: '#a78bfa', fontWeight: 900, fontSize: 11 }}>
          SWINGLAB · SYSTEM BRIEFING (FACTUAL)
        </div>
        <h1 style={{ margin: '8px 0 12px' }}>
          Sistema multi-agente di swing trading US equity su Alpaca
        </h1>
        <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.75 }}>
          Questo documento descrive <strong>solo ciò che il software fa oggi</strong>, come risulta dal codice
          di produzione (backend FastAPI + MongoDB + Alpaca, frontend React). Non è un pitch commerciale:
          è una mappa operativa per un interlocutore tecnico-finanziario che deve giudicare architettura,
          rischio e limiti.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          <Badge kind="LIVE" />
          <span style={{ color: '#94a3b8', fontSize: 11 }}>esecuzione su conto Alpaca (paper)</span>
          <Badge kind="SHADOW" />
          <span style={{ color: '#94a3b8', fontSize: 11 }}>valutazione senza ordine</span>
          <Badge kind="BACKTEST" />
          <span style={{ color: '#94a3b8', fontSize: 11 }}>validato offline / non live</span>
          <Badge kind="RISK" />
          <span style={{ color: '#94a3b8', fontSize: 11 }}>vincolo hard sul capitale</span>
        </div>
      </div>

      <Section title="1 · Cosa è SwingLab (perimetro reale)" color="#22d3ee">
        <p style={{ marginTop: 0 }}>
          SwingLab è un <strong>sistema automatico di analisi e trading swing</strong> su azioni USA,
          con orizzonte tipico multi-giorno. Non è un hedge fund, non gestisce capitale di terzi,
          non ha track record auditato da terzi. Opera su <strong>Alpaca paper trading</strong>
          (ordini reali verso l’API, denaro simulato).
        </p>
        <ul style={{ margin: '0 0 0 18px' }}>
          <li>
            <strong>Universo</strong>: circa 300 ticker azionari USA organizzati per settori (mappa
            ETF settoriali tipo XLK, XLF, XLV, XLI, XLY, XLP, XLE, XLU, XLB, XLC, …). SPY/QQQ/IWM/RSP
            sono usati come <em>riferimento macro e di relative strength</em>, non come universo primario
            di stock-picking.
          </li>
          <li>
            <strong>Metalli</strong>: GLD e SLV sono nell’universo operativo con sleeve dedicata
            (esposizione combinata massima 10% dell’equity), gestita dal RiskManager.
          </li>
          <li>
            <strong>Broker</strong>: Alpaca — ordini buy in modalità <em>notional</em> (size in dollari,
            fractional shares). Stop e target sono gestiti anche a livello software (APM / executor),
            non solo come sola dipendenza dagli ordini broker.
          </li>
          <li>
            <strong>Sessione 23/5</strong>: il sistema riconosce regular hours, pre/post market e overnight
            secondo calendario Alpaca (timezone America/New_York), con pausa di maintenance ~20:00–21:00 ET.
            Un loop interno di positions-tick (configurabile, tipicamente 15 minuti) riesegue APM quando la
            sessione è aperta.
          </li>
        </ul>
      </Section>

      <Section title="2 · Architettura a pipeline (come gira davvero)" color="#3b82f6">
        <p style={{ marginTop: 0 }}>
          Il cuore è l’<code>Orchestrator</code>. Una run completa (<code>run_auto_trader</code> →
          <code>Orchestrator.run</code>) esegue in sequenza:
        </p>
        <ol style={{ margin: '0 0 12px 18px' }}>
          <li>
            <strong>Alpaca snapshot</strong> — equity, cash, buying power, posizioni aperte. Se Alpaca
            non risponde, la pipeline si interrompe.
          </li>
          <li>
            <strong>MacroAnalyst</strong> — costruisce il <em>market context</em>: regime di mercato,
            confidence, exposure multiplier, breadth, volatilità, leadership, rotazione, settori focus/avoid,
            crash radar e segnali di bottom settoriale.
          </li>
          <li>
            <strong>AlphaStrategist</strong> — scorpora candidati long e segnali di uscita dai dati
            pre-analizzati in MongoDB (indicatori, setup score, confluence, Max Strategy, trend).
            Assegna un <em>channel</em> (es. ALPHA / MAX / TREND) ai candidati.
          </li>
          <li>
            <strong>RiskManager</strong> — unica porta di autorizzazione al capitale: loss limits,
            max posizioni, max per settore, R/R minimo per canale, sizing notional, DPS, Kelly,
            slot live MAX/TREND se abilitati, sleeve metalli. Produce approved / rejected trades.
          </li>
          <li>
            <strong>APM (Adaptive Position Manager)</strong> — prima check urgenti (hard stop software),
            poi gestione posizioni (scale-out, trailing / tighten). Può girare anche fuori dalla sola RTH
            nel tick 23/5.
          </li>
          <li>
            <strong>Executor</strong> — traduce gli approved in ordini Alpaca, cancella BUY entry stale,
            riconcilia pending, protegge gli ordini SL/TP esistenti.
          </li>
          <li>
            <strong>Desk Brief</strong> — a fine run genera (o riusa se contesto invariato) un testo
            professionale di desk, lo salva e può inviarlo su Telegram con split automatico dei messaggi.
          </li>
        </ol>
        <p style={{ marginBottom: 0 }}>
          Separatamente, il <strong>data pipeline</strong> (refresh stocks) aggiorna barre e feature
          dell’universo in MongoDB. I metalli (GLD/SLV) sono agganciati allo stesso ciclo di refresh stocks.
          Un lock evita due pipeline dati contemporanee.
        </p>
      </Section>

      <Section title="3 · Gli agenti — mandati e confini" color="#22c55e">
        <Cards
          items={[
            {
              title: 'MacroAnalyst',
              badge: 'LIVE',
              color: '#22d3ee',
              text: 'Non compra. Classifica regime (con isteresi), leadership di mercato, flow settoriale, crash radar. Espone exposure_multiplier usato a valle dal Risk.',
            },
            {
              title: 'AlphaStrategist',
              badge: 'LIVE',
              color: '#3b82f6',
              text: 'Seleziona candidati e sell signal. Integra setup tecnici, confluence, predizioni ML (se disponibili) e piani Max Strategy. Non dimensiona il rischio.',
            },
            {
              title: 'RiskManager',
              badge: 'RISK',
              color: '#ef4444',
              text: 'Unico autorizzatore di size. DPS (moltiplicatore da R/R, ML score, confluence), Kelly frazionato da storico trade, limiti perdita, settori, metalli 10%.',
            },
            {
              title: 'APM',
              badge: 'LIVE',
              color: '#22c55e',
              text: 'Gestione post-ingresso: trigger urgenti, scale-out a livelli, stop software. Loop dedicato positions-tick in sessione 23/5.',
            },
            {
              title: 'Executor',
              badge: 'LIVE',
              color: '#f59e0b',
              text: 'Esecuzione e igiene ordini: notional buy, cancel stale entry, reconcile pending, non tocca SL/TP aperti.',
            },
          ]}
        />
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          Gli agenti condividono stato via <strong>SharedBrain / MongoDB</strong> (regime, approved,
          report). Ogni agente ha parametri persistenti e, dove implementato, un metodo <code>learn()</code>
          che aggiorna soglie in base agli outcome (con limiti di variazione per ciclo).
        </p>
      </Section>

      <Section title="4 · Canali di alpha (logiche distinte)" color="#f59e0b">
        <Cards
          items={[
            {
              title: 'ALPHA',
              badge: 'LIVE',
              color: '#3b82f6',
              text: 'Canale principale di stock-picking su pullback / setup multi-fattore (confluence, RSI, struttura). Usa gli slot residuali dopo i limiti di portafoglio.',
            },
            {
              title: 'MAX Strategy',
              badge: 'SHADOW',
              color: '#f59e0b',
              text: 'Struttura multi-timeframe (weekly POC / volume profile, daily, 4H): piani ARMED→TRIGGERED→CONFIRMED. Risk shadow dimensiona WOULD_APPROVE/REDUCE/REJECT senza necessariamente eseguire. Live gated da flag max_live_enabled + slot dedicati.',
            },
            {
              title: 'TREND',
              badge: 'BACKTEST',
              color: '#a78bfa',
              text: 'Leadership / trend-following. Può produrre candidati con channel TREND; esecuzione live subordinata a trend_live_enabled e slot dedicati nel RiskManager.',
            },
            {
              title: 'Crash radar / Deploy',
              badge: 'LIVE',
              color: '#ef4444',
              text: 'Macro calcola crash radar e condizioni estreme. Il deploy aggressivo su beta (es. SPY a tranche) è un canale opzionale comandato da Settings — non è il path default di stock-picking.',
            },
            {
              title: 'METALS (GLD/SLV)',
              badge: 'NEW',
              color: '#eab308',
              text: 'ETF commodity nello stesso pipeline dati/analisi. Risk clamp: esposizione combinata ≤ 10% equity. Non è un canale macro discrezionale separato: è un vincolo di portafoglio.',
            },
          ]}
        />
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          <strong>Punto critico per un investitore</strong>: “canale presente nel codice” ≠ “sempre live”.
          MAX e TREND hanno interruttori e slot; lo shadow Max scrive decisioni ipotetiche anche quando
          l’esecuzione live è disattivata. I flag si gestiscono da Settings / parametri Risk.
        </p>
      </Section>

      <Section title="5 · RiskManager — motore di capitale" color="#ef4444">
        <p style={{ marginTop: 0 }}>Vincoli hard (possono azzerare o ridurre l’esposizione):</p>
        <ul style={{ margin: '0 0 12px 18px' }}>
          <li>Daily / weekly loss limit e drawdown (status allowed → caution → reduced → stopped).</li>
          <li>Max posizioni aperte e max per settore.</li>
          <li>R/R minimo (anche differenziabile per canale MAX/TREND).</li>
          <li>Cash reserve minima e buying power disponibile.</li>
          <li>Sleeve metalli GLD+SLV ≤ max_metals_pct (default 10%).</li>
          <li>Slot live MAX/TREND se i rispettivi flag sono ON.</li>
        </ul>
        <p style={{ marginBottom: 0 }}>
          <strong>Sizing</strong>: notional in USD. Il size base (% equity) viene moltiplicato per
          <em>exposure di regime</em> × <em>modificatore loss</em> × <strong>DPS</strong> (funzione di
          risk/reward, score ML, confluence) × <strong>Kelly frazionato</strong> (da storico sell con
          pnl_pct, con soglia minima di trade; ridotto ulteriormente in regimi di volatilità HIGH/EXTREME).
          Se stop troppo stretto o size sotto min_notional, il trade è rejected.
        </p>
      </Section>

      <Section title="6 · Max Strategy (motore strutturale)" color="#f59e0b">
        <p style={{ marginTop: 0 }}>
          Implementata come servizio dedicato di market structure (volume profile / POC, VAH/VAL,
          fasi weekly, trigger daily/4H). Non è un generico “buy the dip”.
        </p>
        <div
          style={{
            marginTop: 8,
            background: '#111827',
            borderRadius: 8,
            padding: 12,
            fontFamily: 'monospace',
            fontSize: 11,
            lineHeight: 1.8,
            color: '#e2e8f0',
          }}
        >
          ARMED → TRIGGERED → CONFIRMED_4H / CONFIRMED_DAILY / WAIT_RETEST → INVALIDATED · EXPIRED · CLOSED
        </div>
        <p style={{ marginBottom: 0, marginTop: 12 }}>
          Il Risk costruisce uno <strong>shadow sizing</strong> (WOULD_APPROVE / WOULD_REDUCE / WOULD_REJECT)
          con budget di rischio, tranche e rejection reasons (già open, settore pieno, regime CRASH, ecc.).
          L’esecuzione live resta gated. Questo permette di misurare la qualità del segnale prima di
          scalare il capitale sul canale.
        </p>
      </Section>

      <Section title="7 · LLM — cosa fanno e cosa non fanno" color="#8b5cf6">
        <p style={{ marginTop: 0 }}>
          I modelli linguistici <strong>non inviano ordini</strong> e non sostituiscono il RiskManager.
          Servono a reasoning testuale e al Desk Brief.
        </p>
        <ul style={{ margin: '0 0 12px 18px' }}>
          <li>
            <strong>Catena provider</strong> (ordine di fallback reale nel codice):
            <em>Gemini → Groq → Cerebras</em>. Ogni provider ha una lista di modelli candidati;
            se un modello risponde 404/model_not_found si passa al successivo. Rate-limit 429 marca
            il provider esaurito per la giornata.
          </li>
          <li>
            <strong>Desk Brief</strong>: testo continuo 160–220 parole, italiano, stile portfolio manager.
            Generato a fine pipeline; se tutti i provider falliscono viene usato un
            <em>template strutturato di fallback</em> (mai UI vuota). Invio Telegram con split messaggi.
          </li>
          <li>
            Cache / cooldown per ridurre costo e duplicati; fingerprint di contesto per evitare
            rigenerazioni inutili se il mercato non è cambiato.
          </li>
        </ul>
        <p style={{ marginBottom: 0 }}>
          Limite onesto: su hosting con spin-down il budget tracker in-memory si azzera al cold start.
          La qualità del brief dipende dalla quota API disponibile quel giorno.
        </p>
      </Section>

      <Section title="8 · Dati, ML e learning" color="#38bdf8">
        <ul style={{ margin: '0 0 0 18px' }}>
          <li>
            <strong>Feature store</strong>: MongoDB (`assets`, barre, stato agenti, trade history,
            pending orders, agent_state).
          </li>
          <li>
            <strong>ML</strong>: endpoint di predizione setup e trend (modelli versionati / promote /
            rollback nel backend). Le score, quando presenti, entrano nel DPS e nel ranking Alpha —
            non sono un ordine automatico standalone.
          </li>
          <li>
            <strong>Learning Machine</strong>: `learn()` sugli agenti aggiorna parametri da outcome
            reali (es. confluence minima, comportamento uscite APM), con vincoli di variazione per ciclo
            e history per audit/rollback. Non riscrive la strategia da zero a ogni run.
          </li>
        </ul>
      </Section>

      <Section title="9 · Risultati di backtest interni (non auditati)" color="#a78bfa">
        <p style={{ marginTop: 0 }}>
          Numeri prodotti dal Backtest Lab interno del sistema. Non sono una performance live auditata.
          Config di riferimento usata nei test: mix multi-canale vs buy&hold SPY.
        </p>
        <Table
          head={['Periodo', 'SwingLab', 'SPY', 'Alpha vs SPY', 'Sharpe (SPY)', 'Max DD (SPY)']}
          rows={[
            ['750 giorni', '+85,5%', '+79,5%', '+6,0 pt', '1,59 (1,40)', '16,8% (19,0%)'],
            ['360 giorni', '+42,6%', '+39,7%', '+2,9 pt', '2,24 (1,97)', '6,6% (9,1%)'],
            ['180 giorni', '+20,4%', '+15,1%', '+5,3 pt', '2,24 (1,59)', '5,5% (9,1%)'],
          ]}
        />
        <p style={{ marginBottom: 0, color: '#94a3b8', fontSize: 11.5 }}>
          Limiti metodologici dichiarati: parametri ottimizzati sugli stessi dati possibili,
          costi di transazione non modellati in modo completo, survivorship bias sull’universo,
          storico incompleto su parte dei ticker. Un singolo canale isolato non replica il risultato
          del mix. Qualsiasi due diligence deve trattare questi numeri come <em>ipotesi di lavoro</em>,
          non come guarantee.
        </p>
      </Section>

      <Section title="10 · Cosa un investitore esperto deve mettere in discussione" color="#f97316">
        <ul style={{ margin: '0 0 0 18px' }}>
          <li>Paper ≠ live: slippage, reject, liquidità e psicologia operativa cambiano fuori dal paper.</li>
          <li>Dipendenza da quote LLM di terze parti per il solo layer narrativo (non per l’ordine).</li>
          <li>Hosting (Render) e job ibridi (cron dati + loop in-process): robustezza operativa da monitorare.</li>
          <li>MAX/TREND live sono potenti ma vanno scalati solo con evidenza shadow + slot limitati.</li>
          <li>Assenza di audit esterno indipendente su PnL e su qualità del backtest.</li>
          <li>Concentrazione operativa: un solo account Alpaca, un solo operatore di sistema.</li>
        </ul>
      </Section>

      <Section title="11 · Stato onesto delle componenti" color="#64748b">
        <Table
          head={['Componente', 'Stato', 'Nota']}
          rows={[
            ['Pipeline Macro→Alpha→Risk→APM→Executor', 'LIVE', 'Path principale di produzione'],
            ['Positions tick 23/5 (APM)', 'LIVE', 'Se INTERNAL_SCHEDULER abilitato'],
            ['Desk Brief + Telegram', 'LIVE', 'LLM multi-provider + fallback strutturato'],
            ['Risk DPS + Kelly + metalli 10%', 'LIVE', 'Gate di capitale'],
            ['Max Strategy structure engine', 'LIVE', 'Calcolo piani e shadow'],
            ['Max Strategy esecuzione live', 'GATED', 'Dipende da max_live_enabled / slot'],
            ['Trend Leadership live', 'GATED', 'Dipende da trend_live_enabled / slot'],
            ['Universo ~300 equity + GLD/SLV', 'LIVE', 'Refresh con pipeline stocks'],
            ['Backtest Lab', 'INTERNAL', 'Ricerca e regressione, non marketing'],
            ['Capitale reale di terzi', 'NO', 'Fuori perimetro attuale'],
          ]}
        />
      </Section>

      <Section title="12 · Sintesi in una frase" color="#a78bfa">
        <p style={{ margin: 0 }}>
          SwingLab è un <strong>sistema software di swing trading multi-agente</strong> che unisce
          contesto macro quantitativo, stock-picking multi-canale, un risk engine con sizing adattivo
          (DPS×Kelly×regime), gestione posizioni 23/5 e un layer LLM solo narrativo — oggi in produzione
          su Alpaca paper, con limiti di rischio espliciti e con parti strutturali (Max/Trend live)
          deliberatamente gated finché lo shadow non giustifica più capitale.
        </p>
      </Section>
    </div>
  );
}
