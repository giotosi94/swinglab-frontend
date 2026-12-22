import DeskLock from './components/DeskLock';
import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import './App.css';
import { useToast } from './components/Toast';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import * as api from './utils/api';

// Heavy views stay out of the first bundle (recharts, xyflow, guide).
const Sectors = React.lazy(() => import('./components/Sectors'));
const Stocks = React.lazy(() => import('./components/Stocks'));
const Agents = React.lazy(() => import('./components/Agents'));
const Alpaca = React.lazy(() => import('./components/Alpaca'));
const Settings = React.lazy(() => import('./components/Settings'));
const Guide = React.lazy(() => import('./components/Guide'));
const Trades = React.lazy(() => import('./components/Trades'));
const SystemHealth = React.lazy(() => import('./components/SystemHealth'));

const LIVE_PRICES_MS = 45000;
const ALPACA_MS = 90000;
const DATA_MS = 300000;
const BOOT_ASSET_LIMIT = 80;

function readBoot() {
  try {
    const raw = localStorage.getItem('swinglab_boot');
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (cached && Array.isArray(cached.sectors) && Array.isArray(cached.assets)) return cached;
  } catch {}
  return null;
}

function rememberBoot(sectors, assets) {
  try {
    localStorage.setItem('swinglab_boot', JSON.stringify({
      sectors, assets, ts: Date.now(),
    }));
  } catch {}
}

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

const viewFallback = (
  <div style={{ padding: 20, color: '#94a3b8' }}>Caricamento vista…</div>
);

function App() {
  const toast = useToast();
  const bootRef = useRef(undefined);
  if (bootRef.current === undefined) bootRef.current = readBoot();
  const boot = bootRef.current;

  const [sectors, setSectors] = useState(() => boot?.sectors || []);
  const [assets, setAssets] = useState(() => boot?.assets || []);
  const [stockAssets, setStockAssets] = useState([]);
  const [stockAssetsLoading, setStockAssetsLoading] = useState(false);
  const [view, setView] = useState('dashboard');
  const [selectedSector, setSelectedSector] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [syncing, setSyncing] = useState(() => !(boot?.assets?.length));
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

  const refreshDataInitial = useCallback(async () => {
    const result = await api.fetchSectorsAndAssets(BOOT_ASSET_LIMIT);
    if (!mountedRef.current) return;
    setSyncing(false);
    if (!result) return;
    setSectors(result.sectors);
    setAssets(result.assets);
    rememberBoot(result.sectors, result.assets);
  }, []);

  const refreshDataSilent = useCallback(async () => {
    const result = await api.fetchSectorsAndAssets(BOOT_ASSET_LIMIT);
    if (!mountedRef.current || !result) return;
    setSectors(result.sectors);
    setAssets(result.assets);
    rememberBoot(result.sectors, result.assets);
  }, []);

  const refreshStockOverview = useCallback(async () => {
    setStockAssetsLoading(true);
    const data = await api.fetchAssetsOverview(500);
    if (mountedRef.current && Array.isArray(data)) setStockAssets(data);
    if (mountedRef.current) setStockAssetsLoading(false);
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

  const attachTickerModels = useCallback((ticker) => {
    const key = String(ticker || '').toUpperCase();
    if (!key) return;
    api.fetchMlOne(key).then((ml) => {
      if (!mountedRef.current || !ml || ml.error || ml.ml_score == null) return;
      setMlPredictions((prev) => ({ ...prev, [key]: { ticker: key, ...ml } }));
    });
    api.fetchTrendOne(key).then((tr) => {
      if (!mountedRef.current || !tr || tr.error) return;
      setTrendPredictions((prev) => ({ ...prev, [key]: { ticker: key, ...tr } }));
    });
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const d = await api.searchStock(searchQuery);
    if (d && !d.error) {
      setSelectedStock(d);
      setView('stocks');
      if (d.ticker) attachTickerModels(d.ticker);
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
      attachTickerModels(d.ticker || ticker);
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

  // Critical desk data first. Settings, agents and equity wait so they
  // don't compete with the first paint — and we never scan the ML universe here.
  useEffect(() => {
    refreshMarket();
    refreshTrader();
    refreshDataInitial();

    const later = setTimeout(() => {
      refreshSettings();
      refreshAgentsStatus();
      refreshEquityHistory();
    }, 700);

    const dataTimer = setInterval(refreshDataSilent, DATA_MS);
    return () => {
      clearTimeout(later);
      clearInterval(dataTimer);
    };
  }, [
    refreshDataInitial,
    refreshTrader,
    refreshEquityHistory,
    refreshMarket,
    refreshSettings,
    refreshAgentsStatus,
    refreshDataSilent,
  ]);

  useEffect(() => {
    const needsLive = view === 'dashboard' || view === 'alpaca' || view === 'stocks';
    if (!needsLive) return undefined;

    refreshLivePrices();
    const timer = setInterval(refreshLivePrices, LIVE_PRICES_MS);
    return () => clearInterval(timer);
  }, [view, refreshLivePrices]);

  useEffect(() => {
    const needsAlpaca = view === 'dashboard' || view === 'alpaca';
    if (!needsAlpaca) return undefined;

    refreshAlpaca();
    const timer = setInterval(refreshAlpaca, ALPACA_MS);
    return () => clearInterval(timer);
  }, [view, refreshAlpaca]);

  useEffect(() => {
    if (view === 'agents') refreshAgentsStatus();
    if (view === 'stocks' && stockAssets.length === 0) refreshStockOverview();
    if (view === 'alpaca') refreshEquityHistory();
  }, [view, stockAssets.length, refreshAgentsStatus, refreshStockOverview, refreshEquityHistory]);

  const handleDashboardStockSelect = (stock) => {
    setSelectedStock(stock);
    setView('stocks');
  };

  let screen = null;
  if (view === 'dashboard') {
    screen = (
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
    );
  } else if (view === 'sectors') {
    screen = (
      <Sectors
        sectors={sectors} setSelectedSector={setSelectedSector} setView={setView}
      />
    );
  } else if (view === 'stocks') {
    screen = (
      <Stocks
        assets={stockAssets.length > 0 ? stockAssets : assets}
        selectedSector={selectedSector} setSelectedSector={setSelectedSector}
        selectedStock={selectedStock} setSelectedStock={setSelectedStock}
        livePrices={livePrices}
        onLoadFullStock={loadFullStock}
        mlPredictions={mlPredictions} trendPredictions={trendPredictions}
        stockLoading={stockLoading}
      />
    );
  } else if (view === 'agents') {
    screen = (
      <Agents
        agentsStatus={agentsStatus} agentsLoading={agentsLoading}
        selectedAgent={selectedAgent} setSelectedAgent={setSelectedAgent}
        agentDecisions={agentDecisions}
        fetchAgentDecisions={handleFetchAgentDecisions}
        fetchAgentsStatus={refreshAgentsStatus}
      />
    );
  } else if (view === 'alpaca') {
    screen = (
      <Alpaca
        alpacaData={alpacaData} equityPeriods={equityPeriods}
        selectedPeriod={selectedPeriod} setSelectedPeriod={setSelectedPeriod}
        assets={assets} livePrices={livePrices}
        onLoadFullStock={(ticker) => { loadFullStock(ticker); setView('stocks'); }}
      />
    );
  } else if (view === 'trades') {
    screen = <Trades />;
  } else if (view === 'settings') {
    screen = (
      <Settings
        settings={settings} setSettings={setSettings}
        saveSettings={handleSaveSettings} settingsSaving={settingsSaving}
        alpacaData={alpacaData}
      />
    );
  } else if (view === 'health') {
    screen = <SystemHealth />;
  } else if (view === 'guide') {
    screen = <Guide />;
  }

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
        {syncing && (
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>
            Sincronizzo il desk…
          </div>
        )}
        {view === 'dashboard' ? screen : (
          <Suspense fallback={viewFallback}>{screen}</Suspense>
        )}
      </div>
    </div>
    </DeskLock>
  );
}

export default App;
