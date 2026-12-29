import React, { useEffect, useMemo, useState } from 'react';
import { getRegimeColor } from '../utils/helpers';
import {
  fetchApmHistory,
  fetchApmStatus,
  fetchApmSummary,
  fetchMaxStrategyShadow,
  fetchMaxShortShadow,
  fetchMaxStrategyRiskShadow,
  fetchMaxStrategyValidation,
  runLearnAll,
  fetchAgentParams,
  fetchAgentParamHistory,
  fetchAgentGuardrail,
  runAgentRollback,
  fetchAgentsPerf,
  runAgentsPerf,
  fetchSectorsAndAssets,
} from '../utils/api';
import MlModelsPanel from './MlModelsPanel';
import AgentFloor from './AgentFloor';
import { C, Card } from './ui';

const COLORS = {
  bg: C.bg, panel: C.panel, panel2: C.panel2, border: C.border,
  text: C.text, muted: C.muted, green: C.green, amber: C.amber,
  red: C.red, blue: C.blue, purple: C.purple, orange: C.orange, dim: C.dim,
};

const panel = { background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 16 };
const compactCard = { background: COLORS.panel2, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 };

function formatDate(value) {
  if (!value) return 'Mai';
  const normalized = typeof value === 'string' && !value.endsWith('Z') ? `${value}Z` : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('it-IT');
}

function money(value) {
  const number = Number(value || 0);
  return number.toLocaleString('it-IT', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function Kpi({ label, value, color = COLORS.text, hint }) {
  return (
    <div style={{ ...compactCard, minWidth: 0 }}>
      <div style={{ color: COLORS.muted, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</div>
      <div style={{ color, fontWeight: 800, fontSize: 18, marginTop: 5, overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</div>
      {hint && <div style={{ color: COLORS.muted, fontSize: 10, marginTop: 3 }}>{hint}</div>}
    </div>
  );
}

function Badge({ children, color = COLORS.blue }) {
  return <span style={{ color, background: `${color}18`, border: `1px solid ${color}40`, borderRadius: 999, padding: '3px 8px', fontSize: 10, fontWeight: 700 }}>{children}</span>;
}

function Section({ title, hint, children }) {
  return (
    <section style={{ ...panel, padding: 14, marginBottom: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 800 }}>{title}</div>
      {hint && <div style={{ color: COLORS.muted, fontSize: 11, lineHeight: 1.5, marginTop: 3 }}>{hint}</div>}
      <div style={{ marginTop: 10 }}>{children}</div>
    </section>
  );
}

function Empty({ children }) {
  return <div style={{ color: COLORS.muted, fontSize: 12 }}>{children}</div>;
}

function DecisionList({ items }) {
  if (!items.length) return <Empty>Nessuna mossa recente.</Empty>;
  return items.map((d, i) => (
    <div key={d._id || i} style={{ ...compactCard, marginBottom: 8 }}>
      <div style={{ fontSize: 11, color: COLORS.muted }}>{formatDate(d.created_at)}{d.type ? ` · ${d.type}` : ''}</div>
      <div style={{ fontSize: 12, marginTop: 4, lineHeight: 1.45 }}>{d.reasoning || JSON.stringify(d.data || {}).slice(0, 180)}</div>
    </div>
  ));
}

export default function Agents({ agentsStatus, agentsLoading, selectedAgent, setSelectedAgent, agentDecisions, fetchAgentDecisions, fetchAgentsStatus }) {
  const [perf, setPerf] = useState(null);
  const [perfBusy, setPerfBusy] = useState(false);
  useEffect(() => {
    fetchAgentsPerf().then(setPerf).catch(() => {});
  }, []);
  const [tab, setTab] = useState('overview');
  const [loadingExtra, setLoadingExtra] = useState(true);
  const [apm, setApm] = useState({ status: null, summary: null, history: [] });
  const [maxShadow, setMaxShadow] = useState(null);
  const [shortShadow, setShortShadow] = useState(null);
  const [riskShadow, setRiskShadow] = useState(null);
  const [validation, setValidation] = useState(null);
  const [validationFilter, setValidationFilter] = useState('ACTIONABLE');
  const [learnBusy, setLearnBusy] = useState(false);
  const [learnResult, setLearnResult] = useState(null);
  const [learnError, setLearnError] = useState(null);
  const [alphaParams, setAlphaParams] = useState(null);
  const [apmParams, setApmParams] = useState(null);
  const [alphaHistory, setAlphaHistory] = useState([]);
  const [apmHistoryParams, setApmHistoryParams] = useState([]);
  const [alphaGuardrail, setAlphaGuardrail] = useState(null);
  const [rollbackBusy, setRollbackBusy] = useState(false);
  const [trendAssets, setTrendAssets] = useState([]);

  const ps = agentsStatus?.pipeline_state;
  const agents = agentsStatus?.agents || {};
  const brain = agentsStatus?.shared_brain?.market || {};
  const market = { ...(ps?.market || {}), ...brain };
  const pipeline = ps?.pipeline || {};
  const brainRisk = agentsStatus?.shared_brain?.approved?.risk_report || {};
  const risk = { ...(ps?.risk_report || {}), ...brainRisk };

  async function loadExtras() {
    setLoadingExtra(true);
    const [status, summary, history, alphaShadow, riskSizing, validationData, shortData, aParams, pParams, aHist, pHist, guard, boot] = await Promise.all([
      fetchApmStatus(), fetchApmSummary(7), fetchApmHistory(8),
      fetchMaxStrategyShadow(), fetchMaxStrategyRiskShadow(), fetchMaxStrategyValidation(500), fetchMaxShortShadow(),
      fetchAgentParams('alpha_strategist'),
      fetchAgentParams('adaptive_position_manager'),
      fetchAgentParamHistory('alpha_strategist', 6),
      fetchAgentParamHistory('adaptive_position_manager', 6),
      fetchAgentGuardrail('alpha_strategist'),
      fetchSectorsAndAssets(150),
    ]);
    setApm({ status, summary, history: history?.decisions || [] });
    setMaxShadow(alphaShadow);
    setShortShadow(shortData);
    setRiskShadow(riskSizing);
    setValidation(validationData);
    setAlphaParams(aParams?.params || aParams || null);
    setApmParams(pParams?.params || pParams || null);
    setAlphaHistory(aHist?.history || []);
    setApmHistoryParams(pHist?.history || []);
    setAlphaGuardrail(guard);
    setTrendAssets(boot?.assets || []);
    setLoadingExtra(false);
  }

  async function handleLearn() {
    setLearnBusy(true);
    setLearnError(null);
    try {
      const res = await runLearnAll(false);
      if (!res) {
        setLearnError('Richiesta fallita o backend non raggiungibile');
      } else {
        setLearnResult(res);
        await loadExtras();
        if (fetchAgentsStatus) fetchAgentsStatus();
      }
    } catch (e) {
      setLearnError(String(e?.message || e));
    } finally {
      setLearnBusy(false);
    }
  }

  async function handleRollback() {
    setRollbackBusy(true);
    setLearnError(null);
    try {
      const res = await runAgentRollback('alpha_strategist');
      if (!res || res.error) {
        setLearnError(res?.error || 'Rollback fallito');
      } else {
        setLearnResult({ status: 'rollback', results: { alpha_strategist: { status: 'ok', result: res } } });
        await loadExtras();
        if (fetchAgentsStatus) fetchAgentsStatus();
      }
    } catch (e) {
      setLearnError(String(e?.message || e));
    } finally {
      setRollbackBusy(false);
    }
  }

  useEffect(() => {
    loadExtras();
    const interval = setInterval(loadExtras, 60000);
    return () => clearInterval(interval);
  }, []);

  const nearBuy = useMemo(() => {
    const steps = [
      ['Prezzo fermo', ['PRICE_NOT_STOPPED']],
      ['Momentum', ['NO_MOMENTUM_CHANGE', 'MOMENTUM_CHANGE_REQUIRED']],
      ['Base volumi', ['NO_VOLUME_BASE']],
      ['Shift POC', ['NO_POC_SHIFT']],
      ['Candela', ['NO_BREAKOUT_CANDLE']],
    ];
    const alphaGate = {
      NO_QUALIFIED_REVERSAL: 'niente reversal qualificato',
      NO_EXECUTABLE_STRUCTURAL_TRIGGER: 'niente trigger eseguibile',
      CYCLE_UPPER_EXTENDED: 'ciclo troppo alto',
      NEW_WEEKLY_LOW_BLOCK: 'nuovo minimo weekly',
      FALLING_KNIFE_BLOCK: 'coltello che cade',
    };
    return (maxShadow?.candidates || [])
      .map((item) => {
        const reasons = new Set(item.rejection_reasons || []);
        const missingMax = steps.filter(([, keys]) => keys.some((key) => reasons.has(key))).map(([label]) => label);
        const maxPct = Math.round(((steps.length - missingMax.length) / steps.length) * 100);
        const missingAlpha = Object.entries(alphaGate).filter(([key]) => reasons.has(key)).map(([, label]) => label);
        const alphaPct = Math.max(0, 100 - missingAlpha.length * 25);
        const inTrigger = ['ARMED', 'TRIGGERED', 'WAIT_RETEST', 'CONFIRMED_4H'].includes(item.plan_status);
        return { ...item, missingMax, maxPct, missingAlpha, alphaPct, inTrigger };
      })
      .filter((item) => (item.maxPct >= 60 || item.inTrigger) && !(item.rejection_reasons || []).includes('CYCLE_UPPER_EXTENDED'))
      .sort((a, b) => b.maxPct - a.maxPct || (b.max_score || 0) - (a.max_score || 0))
      .slice(0, 8);
  }, [maxShadow]);

  const nearTrend = useMemo(() => {
    const stepsFor = (asset) => {
      const price = Number(asset.price || 0);
      const ema20 = Number(asset.ema20 || 0);
      const ema50 = Number(asset.ema50 || 0);
      const rsi = Number(asset.rsi || 0);
      const fromHigh = Number(asset.pct_from_high);
      const weekly = (asset.mtf || {}).weekly_trend;
      const aligned = Boolean((asset.mtf || {}).aligned);
      const checks = [
        ['Weekly rialzista', weekly === 'BULL'],
        ['Prezzo > EMA20 > EMA50', price > ema20 && ema20 > ema50 && ema50 > 0],
        ['RSI sotto 80', rsi > 0 && rsi <= 80],
        ['Entro 10% dal massimo', Number.isFinite(fromHigh) && fromHigh >= -10],
        ['Weekly allineato', aligned],
      ];
      const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
      return { missing, pct: Math.round(((checks.length - missing.length) / checks.length) * 100) };
    };
    return (trendAssets || [])
      .map((asset) => ({ ...asset, ...stepsFor(asset) }))
      .filter((asset) => asset.pct >= 60)
      .sort((a, b) => b.pct - a.pct || (b.mtf?.score || 0) - (a.mtf?.score || 0))
      .slice(0, 6);
  }, [trendAssets]);

  const importantApm = (apm.history || []).filter((item) => item.decision !== 'HOLD').slice(0, 5);
  const alphaCounts = maxShadow?.action_counts || {};
  const riskCounts = riskShadow?.decision_counts || {};
  const validationSummary = validation?.summary || {};
  const validationSignals = validation?.signals || [];

  const validationCohorts = useMemo(() => validationSignals.reduce((acc, signal) => {
    const cohort = signal.validation_cohort || 'NON_CLASSIFICATO';
    acc[cohort] = (acc[cohort] || 0) + 1;
    return acc;
  }, {}), [validationSignals]);

  const validationRows = useMemo(() => {
    if (validationFilter === 'ALL') return validationSignals.slice(0, 80);
    return validationSignals.filter((s) => (s.validation_cohort || 'NON_CLASSIFICATO') === validationFilter).slice(0, 80);
  }, [validationSignals, validationFilter]);

  const groups = [
    { label: 'Il giro', tabs: [['desk', 'Desk'], ['macro', 'Macro'], ['alpha', 'Alpha'], ['risk', 'Risk'], ['apm', 'APM'], ['executor', 'Executor']] },
    { label: 'Canali', tabs: [['max', 'Max'], ['trend', 'Trend'], ['short', 'Short']] },
    { label: 'Strumenti', tabs: [['ml', 'ML'], ['llm', 'LLM']] },
  ];

  const pages = {
    desk: ['La mappa del giro. Da qui apri ogni agente.', 'Non compra. Mostra solo chi è in linea e i numeri del conto.'],
    macro: ['Legge indici, settori e volatilità. Scrive il regime e quanta size è ammessa.', 'Non sceglie i titoli. Il testo lungo sta nel tab LLM.'],
    alpha: ['Filtra i titoli e li passa a Max, Trend o Short.', 'Non manda l’ordine. Se la soglia non passa, il titolo non esiste.'],
    max: ['Long sulla base della discesa. Compra solo a sequenza chiusa e con il prezzo sopra il POC maestro.', 'Sotto il maestro, o senza candela, non entra.'],
    trend: ['Long sui titoli già in trend, vicini ai massimi.', 'La forza relativa contro SPY si controlla solo quando costruisce l’ordine.'],
    short: ['Short su metalli e indici quando il mercato scarica.', 'Senza un dump di almeno 3 su 5, o un regime BEAR, resta fermo.'],
    risk: ['Autorizza o blocca il capitale: slot, settore, size, rapporto rischio/rendimento.', 'Se dice no, l’ordine non esiste.'],
    apm: ['Sulle posizioni aperte tiene lo stop e vende i target.', 'Non apre posizioni nuove.'],
    executor: ['Manda l’ordine ad Alpaca e scrive chi è stato comprato.', 'Non decide se comprare.'],
    ml: ['Due modelli. Uno stima se il trade regge, l’altro se il titolo sale nei cinque giorni.', 'Non comprano. Sono un voto in più. La domenica si riallenano.'],
    llm: ['Scrive la lettura del regime, in parole.', 'Non sceglie titoli e non manda ordini.'],
  };

  useEffect(() => {
    const map = {
      macro: 'macro_analyst',
      alpha: 'alpha_strategist',
      risk: 'risk_manager',
      executor: 'executor',
    };
    const name = map[tab];
    if (!name) return;
    setSelectedAgent(name);
    fetchAgentDecisions(name);
  }, [tab]);

  function cohortColor(key) {
    if (key === 'ACTIONABLE') return COLORS.green;
    if (key === 'NEAR_MISS' || key === 'TRIGGER_WATCH' || key === 'RETEST_WATCH') return COLORS.amber;
    if (key === 'REJECTED' || key === 'INVALID') return COLORS.red;
    return COLORS.muted;
  }

  const [does, doesNot] = pages[tab] || ['', ''];
  const title = groups.flatMap((group) => group.tabs).find(([key]) => key === tab)?.[1] || '';
  const decisions = (agentDecisions || []).slice(0, 6);
  const llmText = market.llm_reasoning || brain.llm_reasoning || '';
  const versions = (alphaHistory || []).slice(0, 4);
  const apmVersions = (apmHistoryParams || []).slice(0, 4);

  function openTab(name) {
    const open = {
      macro_analyst: 'macro',
      alpha_strategist: 'alpha',
      risk_manager: 'risk',
      adaptive_position_manager: 'apm',
      executor: 'executor',
    };
    setTab(open[name] || 'desk');
    setSelectedAgent(name);
    if (name !== 'adaptive_position_manager') fetchAgentDecisions(name);
  }

  return (
    <div style={{ color: COLORS.text }}>
      {groups.map((group) => (
        <div key={group.label} style={{ marginBottom: 8 }}>
          <div style={{ color: COLORS.dim, fontSize: 10, fontWeight: 800, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 4 }}>{group.label}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {group.tabs.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                style={{
                  color: tab === key ? COLORS.text : COLORS.muted,
                  background: tab === key ? COLORS.panel2 : 'transparent',
                  border: `1px solid ${tab === key ? COLORS.blue : COLORS.border}`,
                  borderRadius: 8,
                  padding: '7px 12px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div style={{ ...panel, padding: 14, margin: '12px 0' }}>
        <div style={{ fontSize: 16, fontWeight: 800 }}>{title}</div>
        <div style={{ color: COLORS.text, fontSize: 13, lineHeight: 1.5, marginTop: 6 }}>{does}</div>
        <div style={{ color: COLORS.muted, fontSize: 12, lineHeight: 1.5, marginTop: 4 }}>{doesNot}</div>
      </div>

      {tab === 'desk' && (
        <>
          <AgentFloor
            perf={perf}
            busy={perfBusy}
            onRecalc={async () => {
              setPerfBusy(true);
              try {
                await runAgentsPerf();
                const next = await fetchAgentsPerf();
                if (next) setPerf(next);
              } finally {
                setPerfBusy(false);
              }
            }}
            onRefresh={() => { fetchAgentsStatus(); loadExtras(); }}
            steps={pipeline.steps || {}}
            regime={market.regime || market.market_regime}
            armed={alphaCounts.WOULD_ARM || 0}
            ready={alphaCounts.WOULD_BUY || 0}
            waiting={alphaCounts.WOULD_WAIT || 0}
            rejected={alphaCounts.WOULD_REJECT || 0}
            guardrail={alphaGuardrail}
            apmActions={apm.summary?.actions_count ?? apm.summary?.total_actions}
            lastRun={agentsLoading ? 'aggiornamento…' : formatDate(ps?.last_run)}
            onOpen={openTab}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 12 }}>
            <Kpi label="Regime" value={market.regime || market.market_regime || '—'} color={getRegimeColor(market.regime || market.market_regime)} />
            <Kpi label="Exposure" value={market.exposure_multiplier != null ? `${Math.round((market.exposure_multiplier || 0) * 100)}%` : '—'} />
            <Kpi label="Equity" value={money(ps?.equity)} color={COLORS.green} />
            <Kpi label="Cash" value={money(ps?.cash)} />
            <Kpi label="Posizioni" value={ps?.positions ?? '—'} />
          </div>
          <Section title="Canali di Alpha" hint="Nascono dentro Alpha. Non sono un giro a parte.">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
              {[['max', 'Max', `${nearBuy.length} vicini`], ['trend', 'Trend', alphaParams?.trend_live_enabled ? 'acceso' : 'spento'], ['short', 'Short', shortShadow?.enabled ? 'acceso' : 'spento']].map(([key, label, state]) => (
                <button key={key} onClick={() => setTab(key)} style={{ ...compactCard, textAlign: 'left', color: COLORS.text, cursor: 'pointer' }}>
                  <div style={{ fontWeight: 800 }}>{label}</div>
                  <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 4 }}>{state}</div>
                </button>
              ))}
            </div>
          </Section>
          <Section title="Strumenti" hint="Non comprano. Servono agli agenti.">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
              {[['ml', 'ML', 'Due voti'], ['llm', 'LLM', llmText ? 'lettura pronta' : 'nessuna lettura']].map(([key, label, state]) => (
                <button key={key} onClick={() => setTab(key)} style={{ ...compactCard, textAlign: 'left', color: COLORS.text, cursor: 'pointer' }}>
                  <div style={{ fontWeight: 800 }}>{label}</div>
                  <div style={{ color: COLORS.muted, fontSize: 11, marginTop: 4 }}>{state}</div>
                </button>
              ))}
            </div>
          </Section>
        </>
      )}

      {tab === 'macro' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 12 }}>
            <Kpi label="Regime" value={market.regime || market.market_regime || '—'} color={getRegimeColor(market.regime || market.market_regime)} />
            <Kpi label="Dettaglio" value={market.regime_detail || '—'} />
            <Kpi label="Exposure" value={market.exposure_multiplier != null ? `${Math.round(market.exposure_multiplier * 100)}%` : '—'} />
            <Kpi label="Fiducia" value={market.confidence != null ? `${Math.round(market.confidence)}%` : '—'} />
            <Kpi label="Breadth" value={market.breadth_pct != null ? `${Math.round(market.breadth_pct)}%` : '—'} />
            <Kpi label="Volatilità" value={market.volatility || '—'} />
          </div>
          <Section title="Ultime letture">
            <DecisionList items={decisions} />
          </Section>
        </>
      )}

      {tab === 'alpha' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button onClick={handleLearn} disabled={learnBusy} style={{ background: `${COLORS.purple}22`, color: COLORS.text, border: `1px solid ${COLORS.purple}66`, borderRadius: 8, padding: '8px 14px', cursor: learnBusy ? 'wait' : 'pointer', fontWeight: 700, fontSize: 12 }}>
              {learnBusy ? 'Learning…' : 'Lancia learning'}
            </button>
            <button onClick={handleRollback} disabled={rollbackBusy} style={{ background: `${COLORS.red}22`, color: COLORS.text, border: `1px solid ${COLORS.red}55`, borderRadius: 8, padding: '8px 14px', cursor: rollbackBusy ? 'wait' : 'pointer', fontWeight: 700, fontSize: 12 }}>
              {rollbackBusy ? 'Rollback…' : 'Rollback'}
            </button>
          </div>
          {learnError && <div style={{ color: COLORS.red, fontSize: 12, marginBottom: 8 }}>{learnError}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginBottom: 12 }}>
            <div style={compactCard}>
              <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8 }}>Soglie</div>
              <div style={{ fontSize: 12, color: COLORS.muted, lineHeight: 1.7 }}>
                <div>Confluence minima: <strong style={{ color: COLORS.text }}>{alphaParams?.min_confluence ?? '—'}</strong></div>
                <div>RSI massimo: <strong style={{ color: COLORS.text }}>{alphaParams?.max_rsi_entry ?? '—'}</strong></div>
                <div>Versione: <strong style={{ color: COLORS.text }}>{alphaParams?.param_version ?? '—'}</strong></div>
              </div>
            </div>
            <div style={compactCard}>
              <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 8 }}>Guardrail</div>
              <div style={{ fontSize: 12, color: COLORS.muted, lineHeight: 1.7 }}>
                <div>Win rate base: <strong style={{ color: COLORS.text }}>{alphaGuardrail?.baseline?.win_rate != null ? `${alphaGuardrail.baseline.win_rate}%` : '—'}</strong></div>
                <div>Drop: <strong style={{ color: alphaGuardrail?.would_rollback ? COLORS.red : COLORS.text }}>{alphaGuardrail?.drop_pts != null ? `${alphaGuardrail.drop_pts} pts` : '—'}</strong></div>
              </div>
            </div>
          </div>
          <Section title="Versioni" hint="Le ultime soglie salvate. Il rollback torna a quella prima.">
            {versions.length === 0 && <Empty>Nessuna versione salvata.</Empty>}
            {versions.map((row, i) => (
              <div key={row._id || i} style={{ fontSize: 12, color: COLORS.muted, marginBottom: 6 }}>
                v{row.param_version ?? '—'} · {formatDate(row.created_at)}
              </div>
            ))}
          </Section>
          <Section title="Ultime decisioni">
            <DecisionList items={decisions} />
          </Section>
        </>
      )}

      {tab === 'max' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10, marginBottom: 12 }}>
            <Kpi label="Da comprare" value={alphaCounts.WOULD_BUY || 0} color={COLORS.green} />
            <Kpi label="Armati" value={alphaCounts.WOULD_ARM || 0} color={COLORS.blue} />
            <Kpi label="In attesa" value={alphaCounts.WOULD_WAIT || 0} color={COLORS.amber} />
            <Kpi label="Scartati" value={alphaCounts.WOULD_REJECT || 0} color={COLORS.red} />
          </div>
          <Section title="Vicini all’acquisto" hint="Sequenza fatta almeno al 60%. Chi è già sui massimi non compare.">
            {nearBuy.length === 0 && <Empty>Nessuno oltre il 60%.</Empty>}
            {nearBuy.map((row) => (
              <div key={row.ticker} style={{ ...compactCard, marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong>{row.ticker}</strong>
                  <Badge color={row.maxPct >= 80 ? COLORS.green : COLORS.amber}>{row.maxPct}%</Badge>
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>
                  {row.missingMax.length ? `Manca: ${row.missingMax.join(', ')}` : 'Sequenza completa'}
                </div>
                {row.missingAlpha.length > 0 && (
                  <div style={{ fontSize: 11, color: COLORS.dim, marginTop: 2 }}>Alpha blocca: {row.missingAlpha.join(', ')}</div>
                )}
              </div>
            ))}
          </Section>
          <Section title="Schede di validazione" hint={`${validationSummary.total || validationSignals.length || 0} schede. Il filtro mostra solo quel gruppo.`}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              <button onClick={() => setValidationFilter('ALL')} style={{ color: COLORS.text, background: validationFilter === 'ALL' ? COLORS.panel2 : 'transparent', border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '5px 8px', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}>Tutte</button>
              {Object.entries(validationCohorts).map(([key, count]) => (
                <button key={key} onClick={() => setValidationFilter(key)} style={{ color: COLORS.text, background: validationFilter === key ? COLORS.panel2 : 'transparent', border: `1px solid ${validationFilter === key ? cohortColor(key) : COLORS.border}`, borderRadius: 8, padding: '5px 8px', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}>
                  {key} {count}
                </button>
              ))}
            </div>
            {validationRows.slice(0, 8).map((signal) => (
              <div key={signal._id || signal.ticker} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12, marginBottom: 6 }}>
                <strong>{signal.ticker}</strong>
                <span style={{ color: COLORS.muted }}>{signal.status || signal.validation_cohort}</span>
              </div>
            ))}
            {validationRows.length === 0 && <Empty>Nessuna scheda in questo gruppo.</Empty>}
          </Section>
        </>
      )}

      {tab === 'trend' && (
        <Section title={alphaParams?.trend_live_enabled ? 'Canale acceso' : 'Canale spento'} hint="Conta: weekly rialzista, prezzo sopra le medie, RSI sotto 80, entro il 10% dal massimo, weekly allineato.">
          {nearTrend.length === 0 && <Empty>Nessuno con almeno 3 condizioni su 5.</Empty>}
          {nearTrend.map((row) => (
            <div key={row.ticker} style={{ ...compactCard, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{row.ticker}</strong>
                <Badge color={row.pct >= 80 ? COLORS.green : COLORS.amber}>{row.pct}%</Badge>
              </div>
              <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>
                {row.missing.length ? `Manca: ${row.missing.join(', ')}` : 'Condizioni visibili ok. Manca la conferma contro SPY.'}
              </div>
            </div>
          ))}
        </Section>
      )}

      {tab === 'short' && (
        <Section title={shortShadow?.enabled ? 'Canale acceso' : 'Canale spento'} hint={`${shortShadow?.count || 0} candidati. Serve un dump, non un titolo qualsiasi.`}>
          {(shortShadow?.candidates || []).map((c) => (
            <div key={c.ticker} style={{ ...compactCard, marginBottom: 8, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <strong>{c.ticker}</strong>
                <div style={{ color: COLORS.muted, fontSize: 11 }}>{c.short_state} · {c.short_quality}</div>
              </div>
              <div style={{ textAlign: 'right', fontSize: 12 }}>
                <div style={{ color: COLORS.amber }}>{c.short_score}</div>
                <div style={{ color: COLORS.muted }}>dump {c.dump_score}/5</div>
              </div>
            </div>
          ))}
          {!(shortShadow?.candidates || []).length && <Empty>Nessuno. Il mercato non sta scaricando abbastanza.</Empty>}
        </Section>
      )}

      {tab === 'risk' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 12 }}>
            <Kpi label="Bloccati" value={riskCounts.WOULD_REJECT || 0} color={COLORS.red} />
            <Kpi label="Regime che usa" value={market.regime || market.market_regime || '—'} />
          </div>
          <Section title="Ultime decisioni">
            <DecisionList items={decisions} />
          </Section>
        </>
      )}

      {tab === 'apm' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10, marginBottom: 12 }}>
            <Kpi label="Stato" value={apm.status?.status || '—'} />
            <Kpi label="Mosse 7g" value={apm.summary?.actions_count ?? apm.summary?.total_actions ?? '—'} />
            <Kpi label="Soglia di uscita" value={apmParams?.apm_exit_confluence_threshold ?? '—'} />
            <Kpi label="Ore minime" value={apmParams?.apm_min_holding_hours ?? '—'} />
          </div>
          <Section title="Mosse recenti" hint="Stop esclusi. PRESO sulla card è una sua vendita.">
            {importantApm.length === 0 && <Empty>Nessuna mossa recente.</Empty>}
            {importantApm.map((item, i) => (
              <div key={item._id || i} style={{ ...compactCard, marginBottom: 8 }}>
                <strong>{item.ticker}</strong> · {item.decision}
                <div style={{ color: COLORS.muted, fontSize: 11 }}>{formatDate(item.created_at)}</div>
              </div>
            ))}
          </Section>
          <Section title="Versioni dei parametri">
            {apmVersions.length === 0 && <Empty>Nessuna versione salvata.</Empty>}
            {apmVersions.map((row, i) => (
              <div key={row._id || i} style={{ fontSize: 12, color: COLORS.muted, marginBottom: 6 }}>
                v{row.param_version ?? '—'} · {formatDate(row.created_at)}
              </div>
            ))}
          </Section>
        </>
      )}

      {tab === 'executor' && (
        <>
          <div style={{ marginBottom: 12 }}>
            <Kpi label="Ultimo giro" value={agentsLoading ? '…' : formatDate(ps?.last_run)} />
          </div>
          <Section title="Ordini">
            <DecisionList items={decisions} />
          </Section>
        </>
      )}

      {tab === 'ml' && <MlModelsPanel embedded />}

      {tab === 'llm' && (
        <Section title="Lettura del regime">
          {llmText ? (
            <div style={{ color: COLORS.muted, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{llmText}</div>
          ) : (
            <Empty>Nessuna lettura in questo giro. Macro non ha ancora scritto.</Empty>
          )}
        </Section>
      )}
    </div>
  );
}
