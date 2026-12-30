import React from 'react';

const C = {
  bg: '#070b14', card: '#0c1220', card2: '#111827', border: '#1e293b',
  text: '#f8fafc', muted: '#94a3b8', dim: '#64748b',
  blue: '#3b82f6', purple: '#8b5cf6', green: '#22c55e', amber: '#f59e0b',
  red: '#ef4444', cyan: '#22d3ee', gold: '#eab308',
};

function Box({ title, color, children }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
      borderTop: `3px solid ${color}`, padding: 16, marginBottom: 12,
    }}>
      <div style={{ color, fontWeight: 800, fontSize: 14, marginBottom: 8 }}>{title}</div>
      <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.7 }}>{children}</div>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '6px 0', borderBottom: `1px solid ${C.border}` }}>
      <div style={{ color: C.cyan, fontWeight: 700, minWidth: 140, fontSize: 12 }}>{k}</div>
      <div style={{ color: C.muted, fontSize: 12.5 }}>{v}</div>
    </div>
  );
}

export default function Guide() {
  return (
    <div style={{ maxWidth: 880, margin: '0 auto', paddingBottom: 60, color: C.muted }}>
      <div style={{
        background: `linear-gradient(145deg, ${C.card} 0%, #1e1b4b 50%, ${C.bg} 100%)`,
        border: `1px solid ${C.purple}55`, borderRadius: 20, padding: 28, marginBottom: 24,
      }}>
        <div style={{ color: C.purple, fontWeight: 900, fontSize: 11, letterSpacing: 1.2 }}>SWINGLAB</div>
        <h1 style={{ margin: '8px 0 12px', color: C.text, fontSize: 30 }}>Come funziona</h1>
        <p style={{ margin: 0, fontSize: 15, maxWidth: 640, lineHeight: 1.6 }}>
          Il sistema legge il mercato, propone titoli, taglia a quello che c'è sul conto, e compra. Ogni pezzo ha un compito. Nessuno fa il lavoro di un altro.
        </p>
      </div>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>1 · Il ciclo</h2>
      <Box title="Orchestrator" color={C.blue}>
        Parte ogni ciclo. Chiama in ordine: MacroAnalyst, AlphaStrategist, RiskManager, Executor, AdaptivePositionManager. Passa il contesto da uno all'altro. Non decide. Coordina. Alla fine scrive il report e manda il brief su Telegram.
      </Box>
      <Row k="MacroAnalyst" v="Legge SPY, Nasdaq, settori, future, metalli, crypto. Produce il regime e l'esposizione." />
      <Row k="AlphaStrategist" v="Scansiona i titoli. Costruisce i candidati di Max, Trend, Alpha, Short." />
      <Row k="RiskManager" v="Taglia i candidati al cash disponibile. Approva o scarta." />
      <Row k="Executor" v="Manda gli ordini approvati ad Alpaca in notional." />
      <Row k="APM" v="Gestisce le posizioni aperte: stop, target, trailing." />

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>2 · Il mandato</h2>
      <Box title="Regime" color={C.blue}>
        Il macro calcola un punteggio da SPY (distanza dalle medie, ritorni a 5/20/63 giorni), volatilità (VIXY), allineamento degli indici (QQQ, IWM, DIA), crypto, dollaro, obbligazioni, materie prime, breadth. Il punteggio diventa un regime: CRASH, BEAR, NEUTRAL, BULL. C'è isteresi: non cambia regime al primo segnale. Serve conferma.
      </Box>
      <Box title="HMM gate" color={C.cyan}>
        Sopra il regime c'è un Hidden Markov Model a tre stati su SPY. Impara dalle barre: ritorno, volatilità realizzata, range del giorno. Nomina gli stati dalla vol che ha trovato: range (vol bassa), trend (vol media), alta volatilità (vol alta). Non dice se sale o scende. Dice se il mercato è nello stato in cui un setup di swing ha il diritto di esistere. Il gate è aperto solo in trend. In range o alta vol, Max e Trend passano solo i titoli dei settori in focus o in inflow. Se non c'è nessun settore in focus, non blocca. Alpha non viene mai bloccato: continua a mostrare. Le posizioni aperte non vengono chiuse dal gate.
      </Box>
      <Box title="Esposizione" color={C.amber}>
        Ogni regime ha un moltiplicatore di esposizione. BULL 1.0, NARROW_BULL 0.70, PULLBACK 0.75, NEUTRAL 0.60, ROTATION 0.55, EARLY_RECOVERY 0.55, BEAR 0.35, CRASH 0.0. Il risk lo usa per ridurre la size, non per bloccare. Il permesso di operare è il cash e il gate. L'esposizione modula quanto.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>3 · Max</h2>
      <Box title="Cosa cerca" color={C.amber}>
        Max cerca basi dopo una discesa. Non compra un titolo già sui massimi. La logica è: il prezzo si è fermato, i volumi hanno accumulato, il POC si è spostato, una candela di rottura conferma. Solo allora propone.
      </Box>
      <Box title="Il bottom" color={C.amber}>
        Guarda il drawdown a 52 settimane e la posizione nel range. Se è sotto il 25% dal massimo o nel 20% basso del range, la location è valida. Poi conta le conferme: niente nuovi minimi materiali, POC a 20 e 60 giorni che non scende, compressione presente, volume up dominante. Quattro conferme e location valida = ACCUMULATING. Due = BOTTOM_BUILDING. Sotto = MARKDOWN o NEUTRAL.
      </Box>
      <Box title="Lo shift del POC" color={C.amber}>
        Il POC è il prezzo con più volume. Max confronta il POC attuale con quello di qualche barra fa. Se è salito in modo significativo, non nella stessa area volumetrica, è uno shift. Significa che il volume si è spostato in alto. È la prova che qualcuno ha comprato in basso.
      </Box>
      <Box title="La candela di rottura" color={C.amber}>
        Dopo la base, serve una candela che rompe. Il timeframe è quello della stock: daily per le basi daily, 4h se si guarda il 4h. Non è un breakout generico. È la conferma che la base è partita.
      </Box>
      <Box title="I target" color={C.amber}>
        Non sono multipli fissi dell'ATR. Sono i livelli del grafico: massimi precedenti visibili, vecchio POC, ATH. Se patterna bene, lascia una fettina per i nuovi massimi e esce con Fibonacci sui nuovi massimi. Il primo target è il massimo precedente. Gli altri dipendono da cosa incontra.
      </Box>
      <Box title="Il veto sui massimi" color={C.red}>
        Se il prezzo è già salito di brutto ed è sui massimi, Max non lo propone. Non è un filtro sulla profondità del drawdown. È un veto sul prezzo attuale. Un titolo al 20% dal massimo può essere una base valida. Un titolo sui massimi no.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>4 · Trend</h2>
      <Box title="Cosa cerca" color={C.purple}>
        Titoli forti. Weekly trend BULL, prezzo sopra EMA20 sopra EMA50, RSI non estremo, relative strength positiva contro SPY a 126 giorni, non troppo lontano dal massimo a 20 giorni. Stessa regola del gate HMM: se è chiuso, passa solo se il settore è in focus o in inflow.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>5 · Alpha</h2>
      <Box title="Lo scanner" color={C.blue}>
        Alpha calcola una confluence per ogni titolo. Somma punti da: POC (vicino al point of control), pattern candlestick, RSI in fascia, MACD positivo, allineamento EMA, relative volume, rank settoriale, Wyckoff, accumulation score, FVG, posizione nel range, predizione ML, conferme multi-timeframe, shift POC. Il punteggio viene normalizzato. Sopra soglia, il titolo entra nei candidati. Alpha non blocca mai. Mostra tutto. Il gate HMM non lo zittisce.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>6 · Short</h2>
      <Box title="Il canale short" color={C.red}>
        Metalli (GLD, SLV) e indici (SPY, QQQ, IWM, DIA, RSP). Usa Max short: failed spikes sopra il POC, rounding top, retest del POC, migrazione del POC verso il basso. Il macro deve confermare un dump. Ha i suoi slot, ora a 999 come gli altri. Non tocca i long.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>7 · Risk</h2>
      <Box title="L'unico limite è il cash" color={C.red}>
        Il risk parte dal buying power. Toglie il 10% di riserva. Quello che resta è il capitale disponibile. Ogni trade approvato scala da lì. Se un trade non ci sta intero, lo riduce al restante. Se il restante è sotto il minimo notional, lo scarta. Il totale degli ordini non supera mai il cash disponibile.
      </Box>
      <Box title="Cosa non blocca più" color={C.dim}>
        max_positions, max_per_sector, max_live_slots, trend_live_slots, short_slots, leadership_live_slots sono tutti a 999. Non bloccano. I controlli di rischio restano: stop loss, cash reserve, daily e weekly loss limit, drawdown. Solo i conteggi non fermano più.
      </Box>
      <Box title="DPS e Kelly" color={C.amber}>
        DPS è un moltiplicatore da risk/reward, ML score, confluence. Va da circa 0.5x a 1.6x. Kelly frazionato viene dallo storico dei sell con pnl. Ridotto in alta volatilità. Moltiplicano la size. Non danno il permesso. Il permesso è il cash.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>8 · Execution</h2>
      <Box title="Gli ordini" color={C.cyan}>
        L'executor riceve i trade approvati e li manda ad Alpaca in notional. Se il mercato è chiuso, l'ordine resta in coda e parte all'apertura. Quando c'è un fill, Telegram riceve la notifica. Se il mercato è aperto, la notifica dice che è stato aperto. Se è chiuso, dice che c'è un nuovo fill.
      </Box>
      <Box title="APM" color={C.green}>
        Adaptive Position Manager gestisce le posizioni aperte. Muove gli stop, prende i target, fa trailing. Non apre nuove posizioni. Non chiude per il gate HMM. Gestisce quello che c'è.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>9 · LLM</h2>
      <Box title="Il brief" color={C.purple}>
        Alla fine del ciclo, un LLM scrive un brief in italiano, 160–220 parole, stile portfolio manager. Catena: Gemini → Groq → Cerebras. Se uno fallisce, passa al successivo. Se tutti falliscono, c'è un fallback strutturato. Il brief non manda ordini. Non sostituisce il risk. Descrive cosa ha fatto il sistema e perché.
      </Box>

      <h2 style={{ color: C.text, fontSize: 20, margin: '28px 0 12px' }}>10 · Cosa non fa</h2>
      <Box title="Limiti" color={C.dim}>
        Non opera fuori dal cash disponibile. Non compra titoli sui massimi con Max. Non blocca Alpha. Non chiude posizioni aperte per il gate HMM. Non ha più tetti di slot o settori. Non usa il trend a 5 giorni del modello ML per decidere gli ingressi: quel modello è spento. Il canale Trend è un'altra cosa: è il trend-following sui titoli forti.
      </Box>

      <div style={{ marginTop: 32, fontSize: 12, color: C.dim, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
        FastAPI + MongoDB + Alpaca paper + React. Ambiente attuale: paper. Hard refresh se non vedi questa versione.
      </div>
    </div>
  );
}
