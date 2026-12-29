import React, { useEffect, useState } from 'react';
import { getScoreColor, getSetupBadge, getRegimeColor } from '../utils/helpers';
import {
  fetchMarketContext,
  fetchMaxStrategyShadow,
  fetchMaxStrategyValidation,
  fetchAgentParams,
  runProfessionalReport,
  fetchMarketBrief,
  runMarketBrief,
  fetchMacroLive,
} from '../utils/api';
import { API_URL } from '../utils/constants';
import { C, Card, Header, Pill, Metric, Button, EmptyState } from './ui';

const REGIME_EXPLAIN = {
  BULL: 'Trend e partecipazione allineati: il rialzo è ampio e sostenuto.',
  NARROW_BULL: 'Gli indici tengono ma pochi titoli partecipano. Rialzo fragile.',
  PULLBACK_IN_UPTREND: 'Trend intatto, debolezza di breve: le correzioni sono occasioni.',
  NEUTRAL: 'Nessuna direzione chiara. Il sistema resta operativo ma non forza size.',
  ROTATION: 'Il capitale si sta spostando fra settori. Attenzione al cambio di leadership.',
  EARLY_RECOVERY: 'Breve periodo in ripresa, trend ancora debole. Da confermare.',
  BEAR: 'Trend negativo e partecipazione debole. Size fortemente ridotta.',
  CRASH: 'Stress di mercato. Solo Crash Deploy su SPY, niente ingressi ordinari.',
};

const LEADERSHIP_LABEL = {
  BROAD_PARTICIPATION: 'Partecipazione ampia',
  MEGA_CAP_NARROW: 'Rialzo stretto mega-cap',
  NARROW_NON_TECH: 'Rialzo stretto non-tech',
  SMALL_CAP_LED: 'Leadership small cap',
  DEFENSIVE_LED: 'Leadership difensiva',
  NO_CLEAR_LEADERSHIP: 'Nessuna leadership chiara',
};

function stanceFromExposure(multiplier, regime) {
  if (regime === 'CRASH' || regime === 'BEAR') {
    return { label: 'DIFENSIVA', color: C.red, hint: 'Nuovi ingressi ordinari ridotti o bloccati' };
  }
  const pct = Math.round(Number(multiplier || 0) * 100);
  if (pct >= 85) return { label: 'AGGRESSIVA', color: C.green, hint: 'Size piena sui setup che superano la soglia' };
  if (pct >= 60) return { label: 'NEUTRALE', color: C.blue, hint: 'Operativo con size moderata' };
  if (pct >= 35) return { label: 'PRUDENTE', color: C.amber, hint: 'Size ridotta: solo setup di qualità' };
  return { label: 'DIFENSIVA', color: C.red, hint: 'Pochi o nessun nuovo ingresso ordinario' };
}

function exposureMeaning(multiplier) {
  const pct = Math.round(Number(multiplier || 0) * 100);
  if (pct >= 90) return 'Size piena';
  if (pct >= 70) return 'Quasi piena';
  if (pct >= 55) return 'Ridotta';
  if (pct >= 30) return 'Fortemente ridotta';
  return 'Bloccata';
}

function money(value) {
  return `$${Number(value || 0).toLocaleString('it-IT', { maximumFractionDigits: 0 })}`;
}

function parseDate(value) {
  if (!value) return null;
  const normalized = typeof value === 'string' && !value.endsWith('Z') ? `${value}Z` : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatRome(value) {
  const date = parseDate(value);
  if (!date) return null;
  return date.toLocaleString('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    timeZone: 'Europe/Rome',
  });
}

const MACRO_ORDER = ['SPY', 'QQQ', 'IWM', 'DIA', 'RSP', 'GLD', 'SLV', 'USO', 'TLT', 'HYG', 'VXX'];

function macroRows(live, stored) {
  if (live?.quotes?.length) return live.quotes;
  return MACRO_ORDER
    .map((symbol) => {
      const doc = stored?.[symbol];
      if (!doc?.price) return null;
      return {
        symbol,
        price: doc.price,
        change_pct: doc.change_pct,
        trade_time: doc.updated_at,
        stale: false,
      };
    })
    .filter(Boolean);
}

export default function Dashboard({
  marketData,
  assets,
  livePrices,
  alpacaData,
  sectors,
  agentsStatus,
  onGoToAlpaca,
  onGoToAgents,
  onGoToSector,
  onLoadFullStock,
  mlPredictions,
  trendPredictions,
}) {
  const [ctx, setCtx] = useState(null);
  const [highLow, setHighLow] = useState(null);
  const [scheduler, setScheduler] = useState(null);
  const [maxShadow, setMaxShadow] = useState(null);
  const [validation, setValidation] = useState(null);
  const [learnStrip, setLearnStrip] = useState(null);
  const [briefBusy, setBriefBusy] = useState(false);
  const [briefMsg, setBriefMsg] = useState(null);
  const [marketBrief, setMarketBrief] = useState(null);
  const [mbBusy, setMbBusy] = useState(false);
  const [mbMsg, setMbMsg] = useState(null);
  const [briefTab, setBriefTab] = useState('desk');
  const [macroLive, setMacroLive] = useState(null);

  useEffect(() => {
    let alive = true;
    async function loadMacro() {
      const live = await fetchMacroLive();
      if (!alive || !live?.quotes?.length) return;
      setMacroLive(live);
    }
    loadMacro();
    const timer = setInterval(loadMacro, 45000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    let alive = true;

    async function load() {
      const [context, shadow, valid, aParams, pParams, mb] = await Promise.all([
        fetchMarketContext(),
        fetchMaxStrategyShadow(),
        fetchMaxStrategyValidation(200),
        fetchAgentParams('alpha_strategist'),
        fetchAgentParams('adaptive_position_manager'),
        fetchMarketBrief(),
      ]);
      if (!alive) return;
      if (context && context.available) setCtx(context);
      setMaxShadow(shadow);
      setValidation(valid);
      const ap = aParams?.params || aParams || {};
      const pp = pParams?.params || pParams || {};
      setLearnStrip({
        minConf: ap.min_confluence,
        maxRsi: ap.max_rsi_entry,
        exitConf: pp.apm_exit_confluence_threshold,
        alphaVer: ap.param_version,
        apmVer: pp.param_version,
      });
      if (mb) setMarketBrief(mb);
    }

    // Let market and positions paint first. The shadow and the brief are heavy.
    const start = setTimeout(load, 1500);
    const timer = setInterval(load, 120000);
    return () => {
      alive = false;
      clearTimeout(start);
      clearInterval(timer);
    };
  }, []);

  async function handleRegenerateBrief() {
    setBriefBusy(true);
    setBriefMsg(null);
    try {
      const res = await runProfessionalReport();
      if (!res) {
        setBriefMsg('Richiesta fallita o LLM non disponibile');
      } else if (res.professional_report) {
        setBriefMsg('Brief aggiornato');
        const context = await fetchMarketContext();
        if (context && context.available) setCtx(context);
      } else if (res.status === 'skipped') {
        setBriefMsg(res.message || 'LLM non disponibile');
      } else if (res.status === 'error') {
        setBriefMsg(res.error || 'Errore');
      } else {
        setBriefMsg('Risposta ricevuta');
        const context = await fetchMarketContext();
        if (context && context.available) setCtx(context);
      }
    } catch (e) {
      setBriefMsg(String(e?.message || e));
    } finally {
      setBriefBusy(false);
    }
  }

  async function handleRegenerateMarketBrief() {
    setMbBusy(true);
    setMbMsg(null);
    try {
      const res = await runMarketBrief(true);
      if (!res) {
        setMbMsg('Richiesta fallita');
      } else if (res.status === 'generated' || res.text) {
        setMbMsg(res.status === 'cached' ? 'Già aggiornato' : 'Market Brief aggiornato');
        setMarketBrief(res);
      } else if (res.status === 'error') {
        setMbMsg(res.error || 'Errore');
      } else {
        setMbMsg('Risposta ricevuta');
        const fresh = await fetchMarketBrief();
        if (fresh) setMarketBrief(fresh);
      }
    } catch (e) {
      setMbMsg(String(e?.message || e));
    } finally {
      setMbBusy(false);
    }
  }

  const ps = agentsStatus?.pipeline_state;
  const brain = agentsStatus?.shared_brain?.market || {};
  const market = { ...(ps?.market || {}), ...brain };


  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/scheduler/status`).then((res) => res.json()).then((data) => { if (!cancelled) setScheduler(data); }).catch(() => {});
    fetch(`${API_URL}/api/data/high-low`)
      .then((res) => res.json())
      .then((data) => { if (!cancelled) setHighLow(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const regime = ctx?.regime || market.regime || 'NEUTRAL';
  const detail = ctx?.regime_detail || market.regime_detail || regime;
  const confidence = Number(ctx?.confidence ?? market.confidence ?? 0);
  const exposure = Number(ctx?.exposure_multiplier ?? market.exposure_multiplier ?? 0);
  const breadth = Number(ctx?.breadth_pct ?? market.breadth_pct ?? 0);
  const volatility = ctx?.volatility || market.volatility || 'NORMAL';
  const llmMacro = ctx?.llm_reasoning || market.llm_reasoning;
  const professionalReport =
    ctx?.professional_report || market.professional_report || null;
  const reportText = professionalReport || llmMacro;
  const reportSource = professionalReport
    ? 'BRIEF PROFESSIONALE'
    : llmMacro
      ? 'LETTURA MACRO'
      : null;

  const regimeColor = getRegimeColor(regime);
  const stance = stanceFromExposure(exposure, detail === 'CRASH' ? 'CRASH' : regime);

  const lastRun = parseDate(ps?.last_run);
  const minutesAgo = lastRun ? Math.round((Date.now() - lastRun.getTime()) / 60000) : null;
  const fresh = minutesAgo !== null && minutesAgo < 45;

  const focusSectors = ctx?.focus_sectors || [];
  const avoidSectors = ctx?.avoid_sectors || [];
  const leadershipState = ctx?.leadership_state || market.leadership || 'N/D';
  const leadershipLabel = LEADERSHIP_LABEL[leadershipState] || leadershipState;

  const equity = Number(alpacaData?.equity ?? alpacaData?.portfolio_value ?? 0);
  const cash = Number(alpacaData?.cash ?? 0);
  const positions = alpacaData?.positions || [];
  const positionsCount = Array.isArray(positions) ? positions.length : Number(ps?.positions || 0);

  const topSetups = [...(assets || [])]
    .sort((a, b) => (b.setup_score || 0) - (a.setup_score || 0))
    .slice(0, 8);

  const lastActions = ps?.actions || [];
  const alphaCounts = maxShadow?.action_counts || {};
  const volColor = volatility === 'EXTREME' ? C.red : volatility === 'HIGH' ? C.orange : C.green;

  const openPnl = Array.isArray(positions)
    ? positions.reduce((sum, p) => sum + Number(p.unrealized_pl || 0), 0)
    : 0;

  const quotes = macroRows(macroLive, marketData);
  const macroStamp = formatRome(macroLive?.updated_at || quotes[0]?.trade_time);
  const macroFetched = formatRome(macroLive?.fetched_at);

  return (
    <div style={{ color: C.text, paddingBottom: 40 }}>
      <Card
        style={{
          marginBottom: 14,
          padding: 20,
          background:
            'radial-gradient(circle at 92% 8%, rgba(56,189,248,.16), transparent 28%), radial-gradient(circle at 8% 90%, rgba(139,92,246,.12), transparent 32%), linear-gradient(155deg,#0c1426,#070b14)',
          border: '1px solid rgba(148,163,184,0.14)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, color: C.muted, letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: 6 }}>
              Desk · Stance operativa
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: stance.color, letterSpacing: -0.8, lineHeight: 1 }}>
                {stance.label}
              </div>
              <Pill color={regimeColor}>{regime}</Pill>
              {detail && detail !== regime && <Pill color={C.purple}>{detail}</Pill>}
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: C.dim, maxWidth: 520 }}>
              {stance.hint}. {REGIME_EXPLAIN[detail] || REGIME_EXPLAIN[regime] || ''}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Pill color={fresh ? C.green : C.amber}>
              {fresh ? 'DESK ATTIVO' : minutesAgo === null ? 'MAI ESEGUITO' : 'IN RITARDO'}
            </Pill>
            <span style={{ fontSize: 10, color: C.muted }}>
              Pipeline {minutesAgo === null ? 'mai' : minutesAgo < 60 ? `${minutesAgo} min fa` : `${Math.round(minutesAgo / 60)}h fa`}
              {scheduler?.session?.session ? ` · sessione ${scheduler.session.session}` : ''}
              {scheduler?.positions_tick_minutes ? ` · tick ${scheduler.positions_tick_minutes}m` : ''}
            </span>
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 10,
          }}
        >
          <Metric label="Esposizione" value={`${Math.round(exposure * 100)}%`} color={C.green} sub={exposureMeaning(exposure)} />
          <Metric label="Confidenza" value={confidence.toFixed(0)} color={confidence >= 60 ? C.green : confidence >= 45 ? C.amber : C.red} sub="regime" />
          <Metric label="Partecipazione" value={`${breadth.toFixed(0)}%`} color={breadth >= 50 ? C.green : breadth >= 35 ? C.amber : C.red} sub="sopra EMA50" />
          <Metric label="Volatilità" value={volatility} color={volColor} sub="da VIXY / radar" />
          <Metric
            label="Leadership"
            value={typeof leadershipLabel === 'string' ? leadershipLabel.replace(/_/g, ' ').slice(0, 22) : 'N/D'}
            color={C.blue}
            sub={focusSectors.slice(0, 3).join(' · ') || '—'}
          />
        </div>

        {(focusSectors.length > 0 || avoidSectors.length > 0) && (
          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: C.muted }}>Focus</span>
            {focusSectors.map((s) => (
              <Pill key={`f-${s}`} color={C.green}>{s}</Pill>
            ))}
            {avoidSectors.length > 0 && (
              <>
                <span style={{ fontSize: 10, color: C.muted, marginLeft: 6 }}>Evita</span>
                {avoidSectors.map((s) => (
                  <Pill key={`a-${s}`} color={C.red}>{s}</Pill>
                ))}
              </>
            )}
          </div>
        )}
      </Card>

      {quotes.length > 0 && (
        <>
        {highLow?.hl != null && (
          <div style={{ marginTop: 12, fontSize: 12, color: C.muted }}>
            High-Low {highLow.hl} · {highLow.new_highs} massimi / {highLow.new_lows} minimi · {highLow.in_bottom_band ? 'in fascia bottom' : 'fuori fascia'} · {highLow.enabled ? 'acceso' : 'spento'}
          </div>
        )}

        <Card style={{ marginBottom: 14 }}>
          <Header
            eyebrow="Macro"
            title="Prezzi live"
            right={macroStamp ? `Ultimo trade ${macroStamp}` : 'In attesa'}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: 8 }}>
            {quotes.map((q) => {
              const change = Number(q.change_pct || 0);
              const up = change >= 0;
              return (
                <div
                  key={q.symbol}
                  style={{
                    padding: '10px 10px 8px',
                    borderRadius: 12,
                    background: 'rgba(15,23,42,.65)',
                    border: `1px solid ${q.stale ? 'rgba(245,158,11,.35)' : C.border}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.4 }}>{q.symbol}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: up ? C.green : C.red }}>
                      {up ? '+' : ''}{change.toFixed(2)}%
                    </span>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 16, fontWeight: 800, letterSpacing: -0.3 }}>
                    {Number(q.price).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div style={{ marginTop: 4, fontSize: 9, color: C.muted, letterSpacing: 0.4 }}>
                    {['GLD','SLV'].includes(q.symbol) ? 'METALLO' : ['SPY','QQQ','IWM','DIA','RSP'].includes(q.symbol) ? 'INDICE' : ''}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 8, fontSize: 10, color: C.muted }}>
            {macroFetched ? `Letto alle ${macroFetched}` : 'Dati da market regime'}
            {quotes.some((q) => q.stale) ? ' · un prezzo è fermo' : ''}
          </div>
        </Card>
        </>
      )}

      {learnStrip && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 12,
            border: `1px solid ${C.border}`,
            background: 'rgba(139,92,246,.06)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            alignItems: 'center',
            cursor: onGoToAgents ? 'pointer' : 'default',
          }}
          onClick={onGoToAgents}
        >
          <div style={{ fontSize: 11, color: C.dim }}>
            <span style={{ color: C.purple, fontWeight: 800, marginRight: 8 }}>LEARNING</span>
            Alpha min_conf <strong style={{ color: C.text }}>{learnStrip.minConf ?? '—'}</strong>
            {' · '}max RSI <strong style={{ color: C.text }}>{learnStrip.maxRsi ?? '—'}</strong>
            {' · '}APM exit <strong style={{ color: C.text }}>{learnStrip.exitConf ?? '—'}</strong>
            {' · '}v{learnStrip.alphaVer ?? '—'}/{learnStrip.apmVer ?? '—'}
          </div>
          <div style={{ fontSize: 10, color: C.muted }}>Apri Agenti →</div>
        </div>
      )}

      <Card style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => setBriefTab('desk')}
              style={{
                background: briefTab === 'desk' ? 'rgba(139,92,246,.18)' : 'transparent',
                color: briefTab === 'desk' ? C.text : C.dim,
                border: `1px solid ${briefTab === 'desk' ? C.purple + '66' : C.border}`,
                borderRadius: 8,
                padding: '6px 12px',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Desk Brief
            </button>
            <button
              onClick={() => setBriefTab('market')}
              style={{
                background: briefTab === 'market' ? 'rgba(56,189,248,.18)' : 'transparent',
                color: briefTab === 'market' ? C.text : C.dim,
                border: `1px solid ${briefTab === 'market' ? C.blue + '66' : C.border}`,
                borderRadius: 8,
                padding: '6px 12px',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Market Brief
            </button>
          </div>
          <Button
            variant="secondary"
            disabled={briefTab === 'desk' ? briefBusy : mbBusy}
            onClick={briefTab === 'desk' ? handleRegenerateBrief : handleRegenerateMarketBrief}
          >
            {(briefTab === 'desk' ? briefBusy : mbBusy) ? 'Genero…' : 'Rigenera'}
          </Button>
        </div>

        {(briefTab === 'desk' ? briefMsg : mbMsg) && (
          <div style={{ fontSize: 11, color: C.dim, marginBottom: 8 }}>
            {briefTab === 'desk' ? briefMsg : mbMsg}
          </div>
        )}

        {briefTab === 'desk' ? (
          reportText ? (
            <div style={{ fontSize: 13.5, color: '#e2e8f0', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {reportText}
            </div>
          ) : (
            <EmptyState>Nessun Desk Brief salvato. Premi Rigenera o aspetta il prossimo run.</EmptyState>
          )
        ) : (
          marketBrief?.text ? (
            <div style={{ fontSize: 13.5, color: '#e2e8f0', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {marketBrief.text}
            </div>
          ) : (
            <EmptyState>Nessun Market Brief salvato. Premi Rigenera o aspetta il prossimo run.</EmptyState>
          )
        )}
        <div style={{ marginTop: 10, fontSize: 10, color: C.muted }}>
          {briefTab === 'desk'
            ? (reportSource || 'IN ATTESA')
            : `${(marketBrief?.source || 'IN ATTESA').toUpperCase()}${marketBrief?.created_at ? ' · ' + new Date(marketBrief.created_at).toLocaleString('it-IT', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : ''}`}
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14, marginBottom: 14 }}>
        <Card onClick={onGoToAlpaca}>
          <Header eyebrow="Portafoglio" title="Posizioni aperte" right="APRI ALPACA →" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
            <Metric label="Equity" value={money(equity)} color={C.text} />
            <Metric label="Cash" value={money(cash)} color={C.dim} />
            <Metric label="PnL aperto" value={`${openPnl >= 0 ? '+' : ''}${money(openPnl)}`} color={openPnl >= 0 ? C.green : C.red} sub={`${positionsCount} pos`} />
          </div>
          {Array.isArray(positions) && positions.length > 0 ? (
            <div style={{ display: 'grid', gap: 6 }}>
              {positions.slice(0, 6).map((p) => {
                const pnlPct = Number(p.unrealized_plpc || 0) * 100;
                const sym = p.symbol || p.ticker;
                return (
                  <div key={sym} style={{ display: 'grid', gridTemplateColumns: '64px 1fr 72px', gap: 8, alignItems: 'center', padding: '8px 10px', background: C.panel2, border: `1px solid ${C.border2}`, borderRadius: 8 }}>
                    <div style={{ fontWeight: 800, fontSize: 12 }}>{sym}</div>
                    <div style={{ fontSize: 10, color: C.dim }}>{money(p.market_value)} · {Number(p.qty || p.shares || 0).toFixed(2)} sh</div>
                    <div style={{ textAlign: 'right', fontWeight: 800, fontSize: 12, color: pnlPct >= 0 ? C.green : C.red }}>
                      {pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ padding: 18, textAlign: 'center', color: '#475569', fontSize: 12 }}>Nessuna posizione aperta.</div>
          )}
        </Card>

        <Card onClick={onGoToAgents}>
          <Header eyebrow="Automazione" title="Ultime operazioni" right="APRI AGENTI →" />
          {lastActions.length === 0 ? (
            <div style={{ padding: 18, textAlign: 'center', color: '#475569', fontSize: 12 }}>
              Nessuna operazione recente. Il sistema resta fermo quando non trova setup sopra soglia.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 6 }}>
              {lastActions.slice(0, 8).map((a, i) => (
                <div key={`${a.ticker}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 10px', background: C.panel2, border: `1px solid ${C.border2}`, borderRadius: 8 }}>
                  <Pill color={a.action === 'BUY' ? C.green : a.action === 'SELL' ? C.red : C.amber}>{a.action}</Pill>
                  <div style={{ fontSize: 12, fontWeight: 800 }}>{a.ticker}</div>
                  <div style={{ color: C.muted, fontSize: 10 }}>
                    {a.pnl_pct != null ? `${Number(a.pnl_pct) >= 0 ? '+' : ''}${Number(a.pnl_pct).toFixed(1)}%` : a.shares ? `${Number(a.shares).toFixed(2)} sh` : '—'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card style={{ marginBottom: 14 }}>
        <Header eyebrow="Scanner" title="Setup da osservare" right={topSetups.length ? `${topSetups.length} titoli` : '—'} />
        {topSetups.length === 0 ? (
          <div style={{ padding: 18, textAlign: 'center', color: '#475569', fontSize: 12 }}>Nessun setup in evidenza.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
            {topSetups.map((a) => {
              const ticker = a.ticker;
              const score = Number(a.setup_score || 0);
              const change = Number(a.change_pct || 0);
              const price = livePrices?.[ticker]?.price ?? a.price;
              const inFocus = focusSectors.includes(a.sector_code || a.sector);
              return (
                <div key={ticker} onClick={() => onLoadFullStock && onLoadFullStock(ticker)} style={{ padding: 11, background: C.panel2, border: `1px solid ${C.border2}`, borderLeft: `3px solid ${inFocus ? C.green : 'transparent'}`, borderRadius: 10, cursor: onLoadFullStock ? 'pointer' : 'default' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>{ticker}</div>
                    <div style={{ fontSize: 14, fontWeight: 900, color: getScoreColor(score) }}>{score}</div>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 10, color: C.dim }}>
                    {a.setup_type || 'setup'} · <span style={{ color: change >= 0 ? C.green : C.red }}>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</span>
                  </div>
                  <div style={{ marginTop: 6, fontSize: 10, color: C.muted }}>
                    RSI {a.rsi != null ? Number(a.rsi).toFixed(0) : '—'} · ${Number(price || 0).toLocaleString('it-IT', { maximumFractionDigits: 2 })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

    </div>
  );
}
