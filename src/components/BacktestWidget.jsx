import { useState, useEffect, useRef } from "react";
import { API_URL } from "../utils/constants";
import { ComposedChart, Area, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function BacktestWidget() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [pastRuns, setPastRuns] = useState([]);
  const [showLab, setShowLab] = useState(false);
  const [days, setDays] = useState(180);
  const [usePreset, setUsePreset] = useState(true);
  const [sizePct, setSizePct] = useState(18);
  const [maxPos, setMaxPos] = useState(12);
  const [minConf, setMinConf] = useState(48);
  const [momentum, setMomentum] = useState(false);
  const [sectorBottom, setSectorBottom] = useState(false);
  const [crashDeploy, setCrashDeploy] = useState(false);
  const [rotation, setRotation] = useState(false);
  const [sectorIntelligence, setSectorIntelligence] = useState(false);
  const [dynamicSizing, setDynamicSizing] = useState(false);
  const [apmExitProxy, setApmExitProxy] = useState(false);
  const [trendLeadership, setTrendLeadership] = useState(false);
  const [parkSpy, setParkSpy] = useState(false);
  const [coreSpy, setCoreSpy] = useState(0);
  const [coreQqq, setCoreQqq] = useState(0);
  const [trendSlots, setTrendSlots] = useState(4);
  const [trendPerSector, setTrendPerSector] = useState(3);
  const [maxStrategy, setMaxStrategy] = useState(false);
  const [alphaOn, setAlphaOn] = useState(true);
  const [leadership, setLeadership] = useState(false);
  const [bottomEntry, setBottomEntry] = useState(false);
  const [maxSlots, setMaxSlots] = useState(3);
  const [maxStopCap, setMaxStopCap] = useState(15);
  const [maxCycleFilter, setMaxCycleFilter] = useState(false);
  const [maxUpperPos, setMaxUpperPos] = useState(60);
  const [maxRoundingExemption, setMaxRoundingExemption] = useState(false);
  const [maxHeadroom, setMaxHeadroom] = useState(0);
  const [scanStatus, setScanStatus] = useState(null);
  const [scanBusy, setScanBusy] = useState(false);
  const [jobStatus, setJobStatus] = useState(null);
  const pollRef = useRef(null);
  const scanPollRef = useRef(null);

  const loadScanStatus = async () => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      const response = await fetch(`${API_URL}/api/data/max-scan/status`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setScanStatus(data);
      window.clearTimeout(scanPollRef.current);
      if (data.running_now || data.status === "running") {
        scanPollRef.current = window.setTimeout(loadScanStatus, 12000);
      }
    } catch (error) {
      // Non azzerare lo stato precedente se è solo un timeout momentaneo
      setScanStatus(prev => prev ? { ...prev, lastError: error.message } : { status: "error", error: error.message });
      // Riprova comunque tra un po'
      window.clearTimeout(scanPollRef.current);
      scanPollRef.current = window.setTimeout(loadScanStatus, 15000);
    }
  };

  const scanAction = async (action) => {
    setScanBusy(true);
    try {
      const url = action === "stop" ? "/api/data/max-scan/stop" : `/api/data/max-scan/start?restart=${action === "restart" ? "true" : "false"}`;
      await fetch(`${API_URL}${url}`, { method: "POST" });
      window.setTimeout(loadScanStatus, 1500);
    } finally {
      setScanBusy(false);
    }
  };

  const pollJob = async (jobId) => {
    try {
      const response = await fetch(`${API_URL}/api/data/backtest/job/${jobId}`);
      const job = await response.json();
      setJobStatus(job);
      if (job.status === "done") {
        setResult(job.result);
        setLoading(false);
        fetch(`${API_URL}/api/data/backtest/results`).then(r => r.json()).then(d => setPastRuns(d.results || [])).catch(() => {});
        return;
      }
      if (job.status === "error" || job.status === "not_found") {
        setResult({ error: job.error || "Backtest non trovato" });
        setLoading(false);
        window.localStorage.removeItem("swinglab_backtest_job");
        return;
      }
      pollRef.current = window.setTimeout(() => pollJob(jobId), 3000);
    } catch (error) {
      pollRef.current = window.setTimeout(() => pollJob(jobId), 5000);
    }
  };

  useEffect(() => {
    const savedJob = window.localStorage.getItem("swinglab_backtest_job");
    if (savedJob) {
      setLoading(true);
      pollJob(savedJob);
    }
    loadScanStatus();
    return () => {
      window.clearTimeout(pollRef.current);
      window.clearTimeout(scanPollRef.current);
    };
  }, []);

  const runBacktest = async () => {
    setLoading(true);
    setResult(null);
    try {
      const params = new URLSearchParams({
        days: String(days),
        use_apm: "true",
        use_preset: String(usePreset),
        use_mtf: "true",
        use_momentum: String(momentum),
        use_sector_bottom: String(sectorBottom),
        use_crash_deploy: String(crashDeploy),
        use_rotation: String(rotation),
        use_sector_intelligence: String(sectorIntelligence),
        use_dynamic_sizing: String(dynamicSizing),
        use_apm_exit_proxy: String(apmExitProxy),
        use_trend_leadership: String(trendLeadership),
        park_cash_in_spy: String(parkSpy),
        core_spy_pct: String(coreSpy),
        core_qqq_pct: String(coreQqq),
        trend_slots: String(trendSlots),
        trend_max_per_sector: String(trendPerSector),
        use_max_strategy: String(maxStrategy),
        use_alpha: String(alphaOn),
        use_leadership: String(leadership),
        use_bottom_entry: String(bottomEntry),
        max_slots: String(maxSlots),
        max_stop_cap_pct: String(maxStopCap),
        max_cycle_filter: String(maxCycleFilter),
        max_upper_position_pct: String(maxUpperPos),
        max_upper_prior_advance_pct: "100",
        max_allow_rounding_exemption: String(maxRoundingExemption),
        max_min_headroom_atr: String(maxHeadroom),
        t1_ratio: "0.40",
        t2_ratio: "0.70",
        t3_ratio: "1.00",
        t1_size_pct: "30",
        t2_size_pct: "30",
        t3_size_pct: "25",
        floor_t1_pct: "0",
        floor_t2_pct: "3",
        floor_t3_pct: "8",
        min_holding_days: "1",
      });

      if (!usePreset) {
        params.set("position_size_pct", String(sizePct));
        params.set("max_positions", String(maxPos));
        params.set("min_confluence", String(minConf));
      }

      const response = await fetch(`${API_URL}/api/data/backtest/start?${params.toString()}`, { method: "POST" });
      const data = await response.json();
      if (!response.ok || !data.job_id) {
        setResult({ error: data.detail || data.message || "Backtest non avviato" });
        setLoading(false);
        return;
      }
      window.localStorage.setItem("swinglab_backtest_job", data.job_id);
      setJobStatus({ status: data.status, job_id: data.job_id });
      window.clearTimeout(pollRef.current);
      pollJob(data.job_id);
    } catch (error) {
      setResult({ error: `Errore backtest: ${error.message}` });
      setLoading(false);
    }
  };

  const metricsData = result?.metrics || {};
  const benchmark = result?.benchmark || {};
  const config = result?.config || {};
  const positionMetrics = result?.position_metrics || {};
  const apmStats = result?.apm_stats || {};
  const sizingStats = result?.sizing_stats || {};
  const sectorIntelligenceStats = result?.sector_intelligence_stats || {};
  const dataCoverage = result?.data_coverage || {};
  const channelMetrics = result?.channel_metrics || {};
  const alphaChannel = channelMetrics.ALPHA || {};
  const trendChannel = channelMetrics.TREND || {};
  const trendStats = result?.trend_stats || {};
  const parkStats = result?.park_stats || {};
  const coreStats = result?.core_stats || {};
  const crashStats = result?.crash_stats || {};
  const maxChannel = channelMetrics.MAX || {};
  const leadChannel = channelMetrics.LEAD || {};
  const maxStats = result?.max_stats || {};
  const scanDone = scanStatus?.status === "done";
  const scanRunning = Boolean(scanStatus?.running_now);
  const chartData = (result?.equity_curve || []).map((point) => ({
    date: point.date,
    equity: point.equity,
    spy: point.spy_equity ?? null,
    qqq: point.qqq_equity ?? null,
  }));

  const metrics = result ? [
    { label: "Total Return", value: `${Number(metricsData.total_return_pct || 0).toFixed(2)}%`, good: Number(metricsData.total_return_pct || 0) > 0 },
    { label: "Alpha vs SPY", value: `${Number(benchmark.alpha || 0).toFixed(2)}%`, good: Number(benchmark.alpha || 0) > 0 },
    { label: "Alpha vs QQQ", value: `${Number(benchmark.alpha_vs_qqq || 0).toFixed(2)}%`, good: Number(benchmark.alpha_vs_qqq || 0) > 0 },
    { label: "Profit Factor", value: Number(metricsData.profit_factor || 0).toFixed(2), good: Number(metricsData.profit_factor || 0) > 1 },
    { label: "Sharpe", value: Number(metricsData.sharpe_ratio || 0).toFixed(2), good: Number(metricsData.sharpe_ratio || 0) > 1 },
    { label: "Max Drawdown", value: `${Number(metricsData.max_drawdown_pct || 0).toFixed(2)}%`, good: Number(metricsData.max_drawdown_pct || 0) < 10 },
    { label: "Win Rate", value: `${Number(metricsData.win_rate || 0).toFixed(1)}%`, good: Number(metricsData.win_rate || 0) > 50 },
  ] : [];

  const toggleStyle = { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#cbd5e1", cursor: "pointer" };
  const labelStyle = { fontSize: 11, color: "#94a3b8", display: "flex", justifyContent: "space-between", marginBottom: 4 };
  const sliderStyle = { width: "100%", accentColor: "#3b82f6" };

  return (
    <div style={{ background: "#0f172a", borderRadius: 12, padding: 20, border: "1px solid #1e293b", boxShadow: "0 10px 25px rgba(0,0,0,0.18)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 10, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "white" }}>Backtest Lab</h3>
          <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>
            Baseline live: APM 30/30/25, floor 0/3/8, holding minimo 24h, rotazione OFF.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => setShowLab(!showLab)} style={{ background: "#1e293b", color: "#cbd5e1", fontSize: 12, fontWeight: 700, borderRadius: 8, padding: "8px 12px", border: "1px solid #334155", cursor: "pointer" }}>
            {showLab ? "Chiudi configurazione" : "Configura"}
          </button>
          <button onClick={() => scanAction("restart")} disabled={scanBusy} style={{ background: scanBusy ? "#334155" : "#0f766e", color: "white", fontSize: 12, fontWeight: 700, borderRadius: 8, padding: "8px 12px", border: "none", cursor: scanBusy ? "not-allowed" : "pointer" }}>
            {scanBusy ? "Scan Max..." : "Scan Max"}
          </button>
          <button onClick={runBacktest} disabled={loading} style={{ background: loading ? "#334155" : "#2563eb", color: "white", fontSize: 13, fontWeight: 700, borderRadius: 8, padding: "8px 16px", border: "none", cursor: loading ? "not-allowed" : "pointer" }}>
            {loading ? "Simulazione..." : "Avvia backtest"}
          </button>
        </div>
      </div>
      {scanStatus && (
        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 10 }}>
          Scan Max: {scanStatus.status || (scanStatus.running_now ? "running" : "done")}
          {scanStatus.tickers_done != null ? ` · ${scanStatus.tickers_done}/${scanStatus.tickers_total || "?"} ticker` : ""}
          {scanStatus.analyses != null ? ` · ${scanStatus.analyses} analisi` : ""}
          {scanStatus.signals_saved != null ? ` · ${scanStatus.signals_saved} segnali` : ""}
          {scanStatus.lastError ? ` · (timeout: ${scanStatus.lastError})` : ""}
          {scanStatus.error ? ` · errore: ${scanStatus.error}` : ""}
        </div>
      )}

      {showLab && (
        <div style={{ background: "#0f172a", borderRadius: 10, padding: 16, marginBottom: 16, border: "1px solid #334155" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
            <div>
              <label style={labelStyle}><span>Periodo</span><strong style={{ color: "white" }}>{days} giorni</strong></label>
              <input type="range" min={90} max={750} step={10} value={days} onChange={(event) => setDays(Number(event.target.value))} style={sliderStyle} />
            </div>
            <div>
              <label style={labelStyle}><span>Min Confluence</span><strong style={{ color: "white" }}>{minConf}</strong></label>
              <input type="range" min={42} max={60} step={1} value={minConf} onChange={(event) => setMinConf(Number(event.target.value))} disabled={usePreset} style={{ ...sliderStyle, opacity: usePreset ? 0.35 : 1 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Position Size</span><strong style={{ color: "white" }}>{sizePct}%</strong></label>
              <input type="range" min={5} max={25} step={1} value={sizePct} onChange={(event) => setSizePct(Number(event.target.value))} disabled={usePreset} style={{ ...sliderStyle, opacity: usePreset ? 0.35 : 1 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Max posizioni</span><strong style={{ color: "white" }}>{maxPos}</strong></label>
              <input type="range" min={5} max={15} step={1} value={maxPos} onChange={(event) => setMaxPos(Number(event.target.value))} disabled={usePreset} style={{ ...sliderStyle, opacity: usePreset ? 0.35 : 1 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Core SPY fisso</span><strong style={{ color: "#a78bfa" }}>{coreSpy}%</strong></label>
              <input type="range" min={0} max={80} step={10} value={coreSpy} onChange={(event) => setCoreSpy(Number(event.target.value))} style={sliderStyle} />
              <label style={labelStyle}><span>Quota QQQ</span><strong style={{ color: "#a78bfa" }}>{coreQqq}%</strong></label>
              <input type="range" min={0} max={40} step={5} value={coreQqq} onChange={(event) => setCoreQqq(Number(event.target.value))} style={sliderStyle} />
            </div>
            <div>
              <label style={labelStyle}><span>Slot Trend</span><strong style={{ color: "#a78bfa" }}>{trendSlots}</strong></label>
              <input type="range" min={1} max={8} step={1} value={trendSlots} onChange={(event) => setTrendSlots(Number(event.target.value))} disabled={!trendLeadership} style={{ ...sliderStyle, opacity: trendLeadership ? 1 : 0.35 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Trend max per settore</span><strong style={{ color: "#a78bfa" }}>{trendPerSector}</strong></label>
              <input type="range" min={1} max={6} step={1} value={trendPerSector} onChange={(event) => setTrendPerSector(Number(event.target.value))} disabled={!trendLeadership} style={{ ...sliderStyle, opacity: trendLeadership ? 1 : 0.35 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Slot Max</span><strong style={{ color: "#f59e0b" }}>{maxSlots}</strong></label>
              <input type="range" min={1} max={6} step={1} value={maxSlots} onChange={(event) => setMaxSlots(Number(event.target.value))} disabled={!maxStrategy} style={{ ...sliderStyle, opacity: maxStrategy ? 1 : 0.35 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Max stop massimo</span><strong style={{ color: "#f59e0b" }}>{maxStopCap}%</strong></label>
              <input type="range" min={5} max={30} step={1} value={maxStopCap} onChange={(event) => setMaxStopCap(Number(event.target.value))} disabled={!maxStrategy} style={{ ...sliderStyle, opacity: maxStrategy ? 1 : 0.35 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Max blocco ciclo sopra</span><strong style={{ color: "#f59e0b" }}>{maxUpperPos}%</strong></label>
              <input type="range" min={40} max={90} step={5} value={maxUpperPos} onChange={(event) => setMaxUpperPos(Number(event.target.value))} disabled={!maxStrategy || !maxCycleFilter} style={{ ...sliderStyle, opacity: maxStrategy && maxCycleFilter ? 1 : 0.35 }} />
            </div>
            <div>
              <label style={labelStyle}><span>Max spazio min. volume (ATR)</span><strong style={{ color: "#f59e0b" }}>{maxHeadroom}</strong></label>
              <input type="range" min={0} max={4} step={0.5} value={maxHeadroom} onChange={(event) => setMaxHeadroom(Number(event.target.value))} disabled={!maxStrategy} style={{ ...sliderStyle, opacity: maxStrategy ? 1 : 0.35 }} />
            </div>
          </div>

          <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
            <label style={toggleStyle}>
              <input type="checkbox" checked={usePreset} onChange={(event) => setUsePreset(event.target.checked)} />
              Usa parametri live dal database
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={momentum} onChange={(event) => setMomentum(event.target.checked)} />
              Momentum sperimentale
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={sectorBottom} onChange={(event) => setSectorBottom(event.target.checked)} />
              Sector Bottom sperimentale
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={crashDeploy} onChange={(event) => setCrashDeploy(event.target.checked)} />
              Crash Deploy
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={dynamicSizing} onChange={(event) => setDynamicSizing(event.target.checked)} />
              Sizing reale DPS + Kelly + regime
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={apmExitProxy} onChange={(event) => setApmExitProxy(event.target.checked)} />
              APM Exit Proxy point-in-time
            </label>
            <label style={{ ...toggleStyle, color: "#60a5fa", fontWeight: 700 }}>
              <input type="checkbox" checked={sectorIntelligence} onChange={(event) => setSectorIntelligence(event.target.checked)} />
              Sector Intelligence point-in-time
            </label>
            <label style={{ ...toggleStyle, color: "#a78bfa", fontWeight: 700 }}>
              <input type="checkbox" checked={trendLeadership} onChange={(event) => setTrendLeadership(event.target.checked)} />
              Trend Leadership point-in-time
            </label>
            <label style={{ ...toggleStyle, color: "#a78bfa", fontWeight: 700 }}>
              <input type="checkbox" checked={parkSpy} onChange={(event) => setParkSpy(event.target.checked)} />
              Liquidita' in SPY in regime BULL
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={alphaOn} onChange={(event) => setAlphaOn(event.target.checked)} />
              Alpha acceso. Spegnilo per misurare solo Max.
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={leadership} onChange={(event) => setLeadership(event.target.checked)} />
              Leadership. Solo nel rialzo stretto, su chi batte QQQ. Al posto di Alpha.
            </label>
            <label style={toggleStyle}>
              <input type="checkbox" checked={bottomEntry} onChange={(event) => setBottomEntry(event.target.checked)} />
              Max solo su settori in bottom oggi. Metà dei nomi sotto il -30%, lo stesso giorno.
            </label>
            <label style={{ ...toggleStyle, color: "#f59e0b", fontWeight: 700, opacity: scanDone ? 1 : 0.5 }}>
              <input type="checkbox" checked={maxStrategy} disabled={!scanDone && !maxStrategy} onChange={(event) => setMaxStrategy(event.target.checked)} />
              Max Strategy point-in-time. Target del grafico di quel titolo, dal più vicino. Senza 4H storico.
            </label>
            <label style={{ ...toggleStyle, color: "#f59e0b", opacity: maxStrategy ? 1 : 0.4 }}>
              <input type="checkbox" checked={maxCycleFilter} disabled={!maxStrategy} onChange={(event) => setMaxCycleFilter(event.target.checked)} />
              Max filtro ciclo alto
            </label>
            <label style={{ ...toggleStyle, color: "#f59e0b", opacity: maxStrategy ? 1 : 0.4 }}>
              <input type="checkbox" checked={maxRoundingExemption} disabled={!maxStrategy} onChange={(event) => setMaxRoundingExemption(event.target.checked)} />
              Max eccezione basi rounding (PFE)
            </label>
            <label style={{ ...toggleStyle, color: "#94a3b8" }}>
              <input type="checkbox" checked={rotation} onChange={(event) => setRotation(event.target.checked)} />
              Rotazione settoriale, solo test informativo
            </label>
          </div>
          <div style={{ marginTop: 14, padding: 12, background: "#1c1917", border: "1px solid #78350f", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <div style={{ fontSize: 11, color: "#fcd34d" }}>
              <strong>Scansione storica Max:</strong>{" "}
              {scanStatus ? `${scanStatus.status}${scanRunning ? " (in corso)" : ""}, ${scanStatus.tickers_done || 0}/${scanStatus.tickers_total || 0} ticker (${Number(scanStatus.progress_pct || 0).toFixed(1)}%), ${scanStatus.signals_in_db || 0} segnali` : "caricamento..."}
              {!scanDone && <span style={{ color: "#a8a29e" }}> — il toggle Max si attiva a scansione completata</span>}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={loadScanStatus} style={{ background: "#292524", color: "#e7e5e4", fontSize: 11, borderRadius: 6, padding: "5px 10px", border: "1px solid #57534e", cursor: "pointer" }}>Aggiorna</button>
              {scanRunning ? (
                <button onClick={() => scanAction("stop")} disabled={scanBusy} style={{ background: "#7f1d1d", color: "white", fontSize: 11, borderRadius: 6, padding: "5px 10px", border: "none", cursor: "pointer" }}>Ferma</button>
              ) : (
                <button onClick={() => scanAction("start")} disabled={scanBusy} style={{ background: "#b45309", color: "white", fontSize: 11, borderRadius: 6, padding: "5px 10px", border: "none", cursor: "pointer" }}>{scanStatus?.status === "not_started" ? "Avvia scansione" : "Riprendi"}</button>
              )}
            </div>
          </div>
        </div>
      )}

      {loading && (
        <p style={{ color: "#94a3b8", fontSize: 13 }}>
          Simulazione in background{jobStatus?.status ? ` (${jobStatus.status})` : ""}.
          {jobStatus?.elapsed_s != null ? ` Passati ${Math.round(jobStatus.elapsed_s)}s.` : ""}
          {jobStatus?.progress?.pct != null ? ` Avanzamento ${jobStatus.progress.pct}%.` : ""}
          {jobStatus?.eta_s != null ? ` Mancano circa ${Math.round(jobStatus.eta_s)}s.` : ""}
          Puoi cambiare pagina: il risultato resta disponibile.
        </p>
      )}
      {result?.error && <p style={{ color: "#f87171", fontSize: 13 }}>{result.error}</p>}
      {result?.sector_study && (
        <div style={{ marginTop: 16, background: "#0f172a", borderRadius: 10, padding: 14, border: "1px solid #1e293b" }}>
          <h4 style={{ margin: "0 0 8px", fontSize: 13, color: "#94a3b8" }}>Bottom di settore e inferno</h4>
          <p style={{ margin: "0 0 8px", fontSize: 11, color: "#cbd5e1" }}>
            SPY {Number(result.sector_study.spy_pct || 0).toFixed(1)}% · QQQ {Number(result.sector_study.qqq_pct || 0).toFixed(1)}% · RSP {Number(result.sector_study.rsp_pct || 0).toFixed(1)}%. {result.sector_study.note}
          </p>
          {(result.sector_study.sectors || []).map((row) => (
            <div key={row.sector} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#cbd5e1", padding: "4px 0", borderBottom: "1px solid #1e293b" }}>
              <span>{row.sector}</span>
              <span>{row.names || 0} nomi · {row.dd20 || 0} sotto -20% · {row.dd30 || 0} sotto -30% · {row.dd40 || 0} sotto -40%</span>
              <span>Tu {Number(row.pnl || 0) >= 0 ? "+" : ""}${Number(row.pnl || 0).toLocaleString()} · {row.trades}</span>
            </div>
          ))}
        </div>
      )}

      {Array.isArray(result?.sector_breakdown) && result.sector_breakdown.length > 0 && (
        <div style={{ marginTop: 16, background: "#0f172a", borderRadius: 10, padding: 14, border: "1px solid #1e293b" }}>
          <h4 style={{ margin: "0 0 8px", fontSize: 13, color: "#94a3b8" }}>Dove sono andati i soldi</h4>
          {result.sector_breakdown.map((row) => (
            <div key={row.sector} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#cbd5e1", padding: "4px 0", borderBottom: "1px solid #1e293b" }}>
              <span>{row.sector}</span>
              <span>Tu {Number(row.pnl || 0) >= 0 ? "+" : ""}${Number(row.pnl || 0).toLocaleString()} · {row.trades} trade · {row.win_rate}%</span>
              <span style={{ color: "#94a3b8" }}>Settore {row.market_pct == null ? "n/d" : `${Number(row.market_pct).toFixed(1)}%`}</span>
            </div>
          ))}
        </div>
      )}

      {pastRuns.length > 0 && (
        <div style={{ marginTop: 16, background: "#0f172a", borderRadius: 10, padding: 14, border: "1px solid #1e293b" }}>
          <h4 style={{ margin: "0 0 8px", fontSize: 13, color: "#94a3b8" }}>Test salvati, per confrontarli</h4>
          {pastRuns.slice(0, 8).map((run) => (
            <div key={run.job_id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#cbd5e1", padding: "4px 0", borderBottom: "1px solid #1e293b" }}>
              <span>{(run.finished_at || "").slice(0, 16).replace("T", " ")} · {run.days || "?"}g</span>
              <span>Tu {Number(run.return_pct || 0).toFixed(1)}% · SPY {Number(run.spy_return_pct || 0).toFixed(1)}% · QQQ {Number(run.qqq_return_pct || 0).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      )}


      {result && !result.error && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            {metrics.map((metric) => (
              <div key={metric.label} style={{ background: "#111827", borderRadius: 8, padding: 12, border: "1px solid #1e293b" }}>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>{metric.label}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: metric.good ? "#34d399" : "#fbbf24", marginTop: 3 }}>{metric.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8, marginTop: 12 }}>
            {[
              ["Posizioni reali", positionMetrics.total_positions || 0],
              ["Uscite/tranche", result.total_exit_records || 0],
              ["T1 raggiunti", apmStats.t1_reached || 0],
              ["T2 raggiunti", apmStats.t2_reached || 0],
              ["T3 raggiunti", apmStats.t3_reached || 0],
              ["Stop prima T1", apmStats.stopped_before_t1 || 0],
              ["Runner finali", apmStats.runners_closed_at_end || 0],
              ["Esposizione media", `${Number(benchmark.average_invested_pct || 0).toFixed(1)}%`],
              ["Size media reale", `${Number(sizingStats.avg_effective_size_pct || 0).toFixed(2)}%`],
              ["DPS medio", `${Number(sizingStats.avg_dps_multiplier || 1).toFixed(2)}x`],
              ["Kelly medio", `${Number(sizingStats.avg_kelly_multiplier || 1).toFixed(2)}x`],
              ["Regime medio", `${Number(sizingStats.avg_regime_multiplier || 1).toFixed(2)}x`],
              ["APM Exit Proxy", apmStats.apm_exit_proxy_events || 0],
              ["SI promossi", sectorIntelligenceStats.signals_promoted || 0],
              ["SI esclusi", sectorIntelligenceStats.signals_penalized_out || 0],
              ["SI posizioni promosse", sectorIntelligenceStats.promoted_positions || 0],
              ["SI Win Rate", `${Number(sectorIntelligenceStats.promoted_win_rate || 0).toFixed(1)}%`],
              ["SI Profit Factor", Number(sectorIntelligenceStats.promoted_profit_factor || 0).toFixed(2)],
              ["SI P&L promosso", `$${Number(sectorIntelligenceStats.promoted_pnl_dollar || 0).toLocaleString()}`],
              ["ALPHA posizioni", alphaChannel.total_positions || 0],
              ["ALPHA Profit Factor", Number(alphaChannel.profit_factor || 0).toFixed(2)],
              ["ALPHA P&L", `$${Number(alphaChannel.pnl_dollar || 0).toLocaleString()}`],
              ["TREND posizioni", trendChannel.total_positions || 0],
              ["TREND Win Rate", `${Number(trendChannel.win_rate || 0).toFixed(1)}%`],
              ["TREND Profit Factor", Number(trendChannel.profit_factor || 0).toFixed(2)],
              ["TREND P&L", `$${Number(trendChannel.pnl_dollar || 0).toLocaleString()}`],
              ["TREND uscite EMA50", trendStats.trend_exit_ema50 || 0],
              ["TREND bloccati settore", trendStats.sector_blocked || 0],
              ["SPY parcheggio medio", `${Number(parkStats.avg_parked_pct || 0).toFixed(1)}%`],
              ["Giorni parcheggio", parkStats.parked_days || 0],
              ["SPY Sharpe", Number(benchmark.spy_sharpe || 0).toFixed(2)],
              ["SPY Max DD", `${Number(benchmark.spy_max_drawdown_pct || 0).toFixed(2)}%`],
              ["Sharpe vs SPY", Number(benchmark.sharpe_vs_spy || 0).toFixed(2)],
              ["DD migliore di SPY", `${Number(benchmark.drawdown_vs_spy || 0).toFixed(2)}%`],
              ["Core SPY P&L", `$${Number(coreStats.core_pnl_dollar || 0).toLocaleString()}`],
              ["Crash SPY P&L", `$${Number(crashStats.spy_pnl_dollar || 0).toLocaleString()}`],
              ["Crash deploy", crashStats.deploy_events || 0],
              ["MAX posizioni", maxChannel.total_positions || 0],
              ["MAX Win Rate", `${Number(maxChannel.win_rate || 0).toFixed(1)}%`],
              ["MAX Profit Factor", Number(maxChannel.profit_factor || 0).toFixed(2)],
              ["MAX P&L", `$${Number(maxChannel.pnl_dollar || 0).toLocaleString()}`],
              ["LEAD posizioni", leadChannel.total_positions || 0],
              ["LEAD Win Rate", `${Number(leadChannel.win_rate || 0).toFixed(1)}%`],
              ["LEAD Profit Factor", Number(leadChannel.profit_factor || 0).toFixed(2)],
              ["LEAD P&L", `$${Number(leadChannel.pnl_dollar || 0).toLocaleString()}`],
              ["MAX segnali caricati", maxStats.signals_loaded || 0],
              ["MAX setup attivati", maxStats.setups_activated || 0],
              ["MAX scaduti", maxStats.expired || 0],
              ["MAX invalidati", maxStats.invalidated_before_entry || 0],
              ["MAX sopra max entry", maxStats.skipped_above_max_entry || 0],
              ["MAX senza slot", maxStats.no_slot || 0],
              ["MAX bloccati ciclo", maxStats.filters?.cycle_blocked || 0],
              ["MAX eccezioni rounding", maxStats.filters?.exemption_kept || 0],
              ["MAX eccezioni escluse", maxStats.filters?.exemption_removed || 0],
              ["MAX bloccati volume", maxStats.filters?.headroom_blocked || 0],
              ["MAX bloccati bottom", maxStats.bottom_blocked || 0],
              ["Giorni con un settore in bottom", maxStats.bottom_days || 0],
              ["Universo con barre", `${dataCoverage.universe_with_bars || 0}/${dataCoverage.universe_assets || 0}`],
            ].map(([label, value]) => (
              <div key={label} style={{ background: "#111827", borderRadius: 7, padding: 9, border: "1px solid #1e293b" }}>
                <div style={{ color: "#64748b", fontSize: 9 }}>{label}</div>
                <div style={{ color: "#e2e8f0", fontSize: 14, fontWeight: 700, marginTop: 2 }}>{value}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12, padding: 10, background: dataCoverage.is_full_period ? "#052e16" : "#451a03", border: `1px solid ${dataCoverage.is_full_period ? "#166534" : "#92400e"}`, borderRadius: 8, fontSize: 11, color: dataCoverage.is_full_period ? "#86efac" : "#fbbf24" }}>
            Periodo richiesto {dataCoverage.requested_days || days}, eseguito {dataCoverage.executed_days || 0}; copertura {dataCoverage.tickers_complete || 0}/{dataCoverage.tickers_total || 0} ticker; barre min/mediana/max {dataCoverage.bars_min || 0}/{dataCoverage.bars_median || 0}/{dataCoverage.bars_max || 0}.
          </div>
          <div style={{ marginTop: 12, padding: 12, background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 11, color: "#94a3b8" }}>
            Configurazione eseguita: conf {config.min_confluence}, size {config.position_size_pct}%, max {config.max_positions}, APM {config.use_apm ? "ON" : "OFF"}, T1/T2/T3 {config.t1_size_pct}/{config.t2_size_pct}/{config.t3_size_pct}, floor {config.floor_t1_pct}/{config.floor_t2_pct}/{config.floor_t3_pct}, Sector Intelligence {config.use_sector_intelligence ? "ON" : "OFF"}, rotation {config.use_rotation ? "ON" : "OFF"}, crash {config.use_crash_deploy ? "ON" : "OFF"}, DPS+Kelly {config.use_dynamic_sizing ? "ON" : "OFF"}, APM Exit Proxy {config.use_apm_exit_proxy ? "ON" : "OFF"}, Trend {config.use_trend_leadership ? `ON (${config.trend_slots} slot)` : "OFF"}, parcheggio SPY {config.park_cash_in_spy ? "ON" : "OFF"}, core SPY {config.core_spy_pct || 0}%, QQQ {config.core_qqq_pct || 0}%, Alpha {config.use_alpha === false ? "OFF" : "ON"}, Leadership {config.use_leadership ? "ON" : "OFF"}, bottom {config.use_bottom_entry ? "ON" : "OFF"}, Max {config.use_max_strategy ? `ON (${config.max_slots} slot, stop max ${config.max_stop_cap_pct}%, ciclo ${config.max_cycle_filter ? `ON >${config.max_upper_position_pct}%` : "OFF"}, rounding ${config.max_allow_rounding_exemption ? "ON" : "OFF"}, volume ${config.max_min_headroom_atr || 0} ATR)` : "OFF"}{config.use_trend_leadership ? `, trend max/settore ${config.trend_max_per_sector}` : ""}.
          </div>

          {(result.validation_notes || []).map((note) => (
            <div key={note} style={{ marginTop: 6, fontSize: 10, color: "#64748b" }}>{note}</div>
          ))}
        </>
      )}

      {chartData.length > 1 && !result?.error && (
        <div style={{ marginTop: 16, background: "#0f172a", borderRadius: 10, padding: 14, border: "1px solid #1e293b" }}>
          <h4 style={{ margin: "0 0 10px", fontSize: 13, color: "#94a3b8" }}>Equity vs SPY e QQQ, capitale composto</h4>
          <ResponsiveContainer width="100%" height={240}>
            <ComposedChart data={chartData}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#64748b" }} interval="preserveStartEnd" />
              <YAxis domain={["auto", "auto"]} tick={{ fontSize: 10, fill: "#64748b" }} tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 11 }} formatter={(value, name) => [value != null ? `$${Number(value).toLocaleString()}` : "N/D", name === "equity" ? "SwingLab" : name === "qqq" ? "QQQ" : "SPY"]} />
              <ReferenceLine y={config.starting_capital || 100000} stroke="#64748b" strokeDasharray="4 4" />
              <Area type="monotone" dataKey="equity" stroke="#22c55e" fill="#22c55e" fillOpacity={0.12} strokeWidth={2} name="equity" />
              <Line type="monotone" dataKey="spy" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 4" dot={false} name="spy" connectNulls />
              <Line type="monotone" dataKey="qqq" stroke="#60a5fa" strokeWidth={2} strokeDasharray="2 3" dot={false} name="qqq" connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {result?.total_trades != null && !result.error && (
        <p style={{ color: "#64748b", fontSize: 11, marginTop: 12 }}>
          {result.total_trades} posizioni reali, {result.total_exit_records || 0} record di uscita, SPY {Number(benchmark.spy_return_pct || 0).toFixed(2)}%, QQQ {Number(benchmark.qqq_return_pct || 0).toFixed(2)}%, alpha SPY {Number(benchmark.alpha || 0).toFixed(2)}%, alpha QQQ {Number(benchmark.alpha_vs_qqq || 0).toFixed(2)}%, beta {Number(benchmark.beta || 0).toFixed(2)}, correlazione {Number(benchmark.correlation || 0).toFixed(2)}, giorni allineati {benchmark.aligned_days || 0}.
        </p>
      )}
    </div>
  );
}
