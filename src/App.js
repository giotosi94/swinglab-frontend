import DeskLock from './components/DeskLock';
import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import './App.css';
import { useToast } from './components/Toast';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Sectors from './components/Sectors';
import Stocks from './components/Stocks';
import Agents from './components/Agents';
import Alpaca from './components/Alpaca';
import Settings from './components/Settings';
const Guide = React.lazy(() => import('./components/Guide'));
const Trades = React.lazy(() => import('./components/Trades'));
const SystemHealth = React.lazy(() => import('./components/SystemHealth'));
import * as api from './utils/api';

// Polling intervals (ms) — P0: less aggressive, view-aware
const LIVE_PRICES_MS = 45000;   // was 15s → was redrawing whole app
const ALPACA_MS = 90000;        // was 60s
const DATA_MS = 300000;         // 5 min, silent (no loading flash)

function shallowEqualPrices(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (let i = 0; i < ka.length; i++) {
    const k = ka[i];
    if (a[k] !== b[k]) return false;
  }
  return true;
}

function App() {
  const toast = useToast();

  const [sectors, setSectors] = useState([]);
  const [assets, setAssets] = useState([]);
  const [stockAssets, setStockAssets] = useState([]);
  const [stockAssetsLoading, setStockAssetsLoading] = useState(false);
  const [view, setView] = useState('dashboard');
  const [selectedSector, setSelectedSector] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [loading, setLoading] = useState(() => {
    try { return !localStorage.getItem('swinglab_boot'); } catch { return true; }
  });
  const [bootCached, setBootCached] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [traderData, setTraderData] = useState(null);
  const [alpacaData, setAlpacaData] = useState(null);
  const [livePrices, setLivePrices] = useState({});
  const [equityPeriods, setEquityPeriods] = useState({});
  const [marketData, setMarketData] = useState({});
  const [selectedPeriod, setSelectedPeriod] = useState('1M');
  const [mlPredictions, setMlPredictions] = useState({});
  const [trendPredictions, setTrendPredictions] = useState({});
  const [stockLoading, setStockLoading] = useState(false);

  const [agentsStatus, setAgentsStatus] = useState(null);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agentDecisions, setAgentDecisions] = useState([]);

  const [settings, setSettings] = useState({
    max_positions: 5,
    risk_pct_per_trade: 2,
    max_position_pct: 20,
    min_risk_reward: 1.5,
    max_per_sector: 2,
    daily_loss_limit_pct: -3,
    weekly_loss_limit_pct: -5,
    starting_capital: 100000,
  });
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Ignore stale responses when component unmounted / view changed mid-fetch
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const refreshMarket = useCallback(async () => {
    const d = await api.fetchMarket();
    if (!mountedRef.current) return;
    if (d && typeof d === 'object') setMarketData(d);
  }, []);

  const refreshEquityHistory = useCallback(async () => {
    const d = await api.fetchEquityHistory();
    if (!mountedRef.current) return;
    if (d && typeof d === 'object') setEquityPeriods(d);
  }, []);

  const refreshLivePrices = useCallback(async () => {
    const d = await api.fetchLivePrices();
    if (!mountedRef.current) return;
    if (d && typeof d === 'object' && !d.detail) {
      setLivePrices((prev) => (shallowEqualPrices(prev, d) ? prev : d));
    }
  }, []);

  const refreshAlpaca = useCallback(async () => {
    const d = await api.fetchAlpaca();
    if (!mountedRef.current) return;
    if (d && !d.error) setAlpacaData(d);
  }, []);

  const refreshTrader = useCallback(async () => {
    const d = await api.fetchTrader();
    if (!mountedRef.current) return;
    if (d && !d.error) setTraderData(d);
  }, []);

  // Initial load: shows loading spinner once
  const refreshDataInitial = useCallback(async () => {
    let hasCache = false;
    try {
      const raw = localStorage.getItem('swinglab_boot');
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && Array.isArray(cached.sectors) && Array.isArray(cached.assets)) {
          setSectors(cached.sectors);
          setAssets(cached.assets);
          hasCache = true;
          setBootCached(true);
          setLoading(false);
        }
      }
    } catch {}
    if (!hasCache) setLoading(true);
    const result = await api.fetchSectorsAndAssets(250);
    if (mountedRef.current && result) {
      setSectors(result.sectors);
      setAssets(result.assets);
      try {
        localStorage.setItem('swinglab_boot', JSON.stringify({
          sectors: result.sectors, assets: result.assets, ts: Date.now(),
        }));
      } catch {}
    }
    if (mountedRef.current) setLoading(false);
  }, []);

  // Background refresh: no loading flash / no full-page "recalculate" feel
  const refreshDataSilent = useCallback(async () => {
    const result = await api.fetchSectorsAndAssets(250);
    if (!mountedRef.current || !result) return;
    setSectors(result.sectors);
    setAssets(result.assets);
    try {
      localStorage.setItem('swinglab_boot', JSON.stringify({
        sectors: result.sectors, assets: result.assets, ts: Date.now(),
      }));
    } catch {}
  }, []);

  const refreshStockOverview = useCallback(async () => {
    setStockAssetsLoading(true);
    const data = await api.fetchAssetsOverview(500);
    if (mountedRef.current && Array.isArray(data)) setStockAssets(data);
    if (mountedRef.current) setStockAssetsLoading(false);
  }, []);

  const refreshMlPredictions = useCallback(async () => {
    const d = await api.fetchMlPredictions();
    if (!mountedRef.current || !d || !d.top_20) return;
    const map = {};
    d.top_20.forEach((p) => { map[p.ticker] = p; });
    setMlPredictions(map);
  }, []);

  const refreshTrendPredictions = useCallback(async () => {
    const d = await api.fetchTrendPredictions();
    if (!mountedRef.current || !d || !d.predictions) return;
    const map = {};
    d.predictions.forEach((p) => { map[p.ticker] = p; });
    setTrendPredictions(map);
  }, []);

  const refreshAgentsStatus = useCallback(async () => {
    setAgentsLoading(true);
    const d = await api.fetchAgentsStatus();
    if (mountedRef.current && d && !d.error) setAgentsStatus(d);
    if (mountedRef.current) setAgentsLoading(false);
  }, []);

  const refreshSettings = useCallback(async () => {
    const d = await api.fetchSettings();
    if (!mountedRef.current) return;
    if (d && !d.error && d.max_positions) setSettings((p) => ({ ...p, ...d }));
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const d = await api.searchStock(searchQuery);
    if (d && !d.error) {
      setSelectedStock(d);
      setView('stocks');
    } else {
      toast.error(d?.error || 'Ricerca fallita');
    }
    setSearching(false);
    setSearchQuery('');
  };

  const loadFullStock = async (ticker) => {
    setStockLoading(true);
    const d = await api.searchStock(ticker);
    if (d && !d.error) {
      setSelectedStock(d);
    } else {
      toast.error(`Errore caricamento ${ticker}`);
    }
    setStockLoading(false);
  };

  const handleFetchAgentDecisions = async (name) => {
    const d = await api.fetchAgentDecisions(name, 20);
    if (d && d.decisions) setAgentDecisions(d.decisions);
  };

  const handleSaveSettings = async (changes) => {
    setSettingsSaving(true);
    const d = await api.saveSettings(changes);
    if (d && !d.error) {
      setSettings((previous) => ({ ...previous, ...(d.settings || changes) }));
      toast.success('Modifiche salvate e propagate');
      setSettingsSaving(false);
      return true;
    }
    toast.error('Salvataggio settings fallito');
    setSettingsSaving(false);
    return false;
  };

  // ── Boot: one-shot loads + slow silent data interval ─────────────────────
  useEffect(() => {
    refreshDataInitial();
    refreshTrader();
    refreshAlpaca();
    refreshLivePrices();
    refreshEquityHistory();
    refreshMarket();
    refreshSettings();
    refreshAgentsStatus();
    refreshMlPredictions();
    refreshTrendPredictions();

    const dataTimer = setInterval(refreshDataSilent, DATA_MS);

    return () => {
      clearInterval(dataTimer);
    };
  }, [
    refreshDataInitial,
    refreshTrader,
    refreshAlpaca,
    refreshLivePrices,
    refreshEquityHistory,
    refreshMarket,
    refreshSettings,
    refreshAgentsStatus,
    refreshMlPredictions,
    refreshTrendPredictions,
    refreshDataSilent,
  ]);

  // ── P0: live prices only on views that show them ─────────────────────────
  useEffect(() => {
    const needsLive = view === 'dashboard' || view === 'alpaca' || view === 'stocks';
    if (!needsLive) return undefined;

    refreshLivePrices();
    const timer = setInterval(refreshLivePrices, LIVE_PRICES_MS);
    return () => clearInterval(timer);
  }, [view, refreshLivePrices]);

  // ── P0: alpaca poll only on dashboard / alpaca ───────────────────────────
  useEffect(() => {
    const needsAlpaca = view === 'dashboard' || view === 'alpaca';
    if (!needsAlpaca) return undefined;

    refreshAlpaca();
    const timer = setInterval(refreshAlpaca, ALPACA_MS);
    return () => clearInterval(timer);
  }, [view, refreshAlpaca]);

  // ── Load heavy data only when entering the related view ──────────────────
  useEffect(() => {
    if (view === 'agents') refreshAgentsStatus();
    if (view === 'stocks' && stockAssets.length === 0) refreshStockOverview();
    if (view === 'alpaca') refreshEquityHistory();
  }, [view, stockAssets.length, refreshAgentsStatus, refreshStockOverview, refreshEquityHistory]);

  const handleDashboardStockSelect = (stock) => {
    setSelectedStock(stock);
    setView('stocks');
  };

  return (
    <DeskLock>
    <div style={{
      background: '#0a0e17', minHeight: '100vh', color: 'white',
      fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
    }}>
      <Navbar
        view={view} setView={setView}
        searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        handleSearch={handleSearch} searching={searching}
        traderData={traderData}
        setSelectedStock={setSelectedStock}
        setSelectedSector={setSelectedSector}
      />

      <div style={{ padding: '16px 20px', maxWidth: 1400, margin: '0 auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>
            <div style={{
              width: 32, height: 32, border: '3px solid #1e293b',
              borderTopColor: '#3b82f6', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite', margin: '0 auto 12px',
            }} />
            Caricamento SwingLab…
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : view === 'dashboard' ? (
          <Dashboard
            marketData={marketData} assets={assets} livePrices={livePrices}
            setSelectedStock={handleDashboardStockSelect}
            alpacaData={alpacaData} sectors={sectors}
            agentsStatus={agentsStatus}
            onGoToAlpaca={() => setView('alpaca')}
            onGoToAgents={() => setView('agents')}
            onGoToSector={(code) => { setSelectedSector(code); setView('stocks'); }}
            onLoadFullStock={(ticker) => { loadFullStock(ticker); setView('stocks'); }}
            mlPredictions={mlPredictions} trendPredictions={trendPredictions}
          />
        ) : view === 'sectors' ? (
          <Sectors
            sectors={sectors} setSelectedSector={setSelectedSector} setView={setView}
          />
        ) : view === 'stocks' ? (
          <Stocks
            assets={stockAssets.length > 0 ? stockAssets : assets}
            selectedSector={selectedSector} setSelectedSector={setSelectedSector}
            selectedStock={selectedStock} setSelectedStock={setSelectedStock}
            livePrices={livePrices}
            onLoadFullStock={loadFullStock}
            mlPredictions={mlPredictions} trendPredictions={trendPredictions}
            stockLoading={stockLoading}
          />
        ) : view === 'agents' ? (
          <Agents
            agentsStatus={agentsStatus} agentsLoading={agentsLoading}
            selectedAgent={selectedAgent} setSelectedAgent={setSelectedAgent}
            agentDecisions={agentDecisions}
            fetchAgentDecisions={handleFetchAgentDecisions}
            fetchAgentsStatus={refreshAgentsStatus}
          />
        ) : view === 'alpaca' ? (
          <Alpaca
            alpacaData={alpacaData} equityPeriods={equityPeriods}
            selectedPeriod={selectedPeriod} setSelectedPeriod={setSelectedPeriod}
            assets={assets} livePrices={livePrices}
            onLoadFullStock={(ticker) => { loadFullStock(ticker); setView('stocks'); }}
          />
        ) : view === 'trades' ? (
          <Suspense fallback={<div style={{padding:20,color:'#94a3b8'}}>Caricamento...</div>}><Trades /></Suspense>
        ) : view === 'settings' ? (
          <Settings
            settings={settings} setSettings={setSettings}
            saveSettings={handleSaveSettings} settingsSaving={settingsSaving}
            alpacaData={alpacaData}
          />
        ) : view === 'health' ? (
          <Suspense fallback={<div style={{padding:20,color:'#94a3b8'}}>Caricamento...</div>}><SystemHealth /></Suspense>
        ) : view === 'guide' ? (
          <Suspense fallback={<div style={{padding:20,color:'#94a3b8'}}>Caricamento...</div>}><Guide /></Suspense>
        ) : null}
      </div>
    </div>
    </DeskLock>
  );
}

export default App;
