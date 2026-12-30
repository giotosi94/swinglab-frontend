import { API } from './constants';

async function get(path, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API}${path}`, { signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function deskToken() {
  try { return localStorage.getItem('swinglab_desk') || ''; } catch { return ''; }
}

async function post(path, body = null, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const opts = { method: 'POST', headers: {}, signal: ctrl.signal };
    const token = deskToken();
    if (token) opts.headers.Authorization = `Bearer ${token}`;
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(`${API}${path}`, opts);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const fetchMarket = () => get('/api/data/market');
export const fetchMacroLive = () => get('/api/data/macro-live');
export const fetchEquityHistory = () => get('/api/data/alpaca/history');
export const fetchEquitySnapshots = (hours = 24) => get(`/api/data/alpaca/equity-snapshots?hours=${hours}`);
export const fetchLivePrices = () => get('/api/data/live');
export const fetchAlpaca = () => get('/api/data/alpaca');
export const fetchTrader = () => get('/api/data/autotrader');
export const fetchBenchmark = (period) => get(`/api/data/benchmark/spy?period=${period}`);
export const fetchNews = (ticker) => get(`/api/data/news/${ticker}`);
export const fetchStartingCapital = () => get('/api/data/starting-capital');
export const fetchPositionsDetail = () => get('/api/debug/positions-detail');
export const runTrader = () => post('/api/data/autotrader/run');
export const searchStock = (query) => get(`/api/data/search/${query.trim().toUpperCase()}`);
export const fetchAllTickers = () => get('/api/data/tickers/list');

export const fetchAssetsOverview = (limit = 500) =>
  get(`/api/assets/overview?limit=${limit}`, 20000);

export async function fetchSectorsAndAssets(limit = 80) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    // Trailing slash avoids a 307 round-trip on FastAPI.
    const [sRes, aRes] = await Promise.all([
      fetch(`${API}/api/sectors/`, { signal: ctrl.signal }),
      fetch(`${API}/api/assets/?limit=${limit}`, { signal: ctrl.signal }),
    ]);
    if (!sRes.ok || !aRes.ok) return null;
    return { sectors: await sRes.json(), assets: await aRes.json() };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const fetchAnalytics = () => get('/api/trades/analytics');
export const fetchAgentsStatus = () => get('/api/agents/status');
export const fetchAgentDecisions = (name, limit = 20) => get(`/api/agents/${name}/decisions?limit=${limit}`);
export const fetchApmHistory = (limit = 30) => get(`/api/agents/apm-history?limit=${limit}`);
export const fetchApmStatus = () => get('/api/agents/apm/status');
export const fetchApmSummary = (days = 7) => get(`/api/agents/apm/summary?days=${days}`);
export const fetchMaxStrategyShadow = () => get('/api/data/max-strategy-shadow');
export const fetchMaxShortShadow = () => get('/api/data/max-short-shadow');
export const fetchMaxStrategyRiskShadow = () => get('/api/data/max-strategy-risk-shadow');
export const fetchMaxStrategyValidation = (limit = 100) => get(`/api/data/max-strategy-validation?limit=${limit}`);
export const fetchMarketContext = () => get('/api/data/market-context');

export const runLearnAll = (force = false) =>
  post(`/api/agents/learn${force ? '?force=true' : ''}`);
export const fetchAgentParams = (name) => get(`/api/agents/${name}/params`);
export const fetchAgentParamHistory = (name, limit = 12) =>
  get(`/api/agents/${name}/param-history?limit=${limit}`);
export const fetchAgentsPerf = () => get('/api/agents/performance');
export const runAgentsPerf = () => post('/api/agents/performance/run');
export const fetchAgentPerformance = (name, limit = 8) =>
  get(`/api/agents/${name}/performance?limit=${limit}`);
export const runProfessionalReport = () => post('/api/agents/professional-report');
export const fetchMarketBrief = () => get('/api/agents/market-brief');
export const runMarketBrief = (force = false) =>
  post(`/api/agents/market-brief${force ? '?force=true' : ''}`);
export const fetchAgentGuardrail = (name) => get(`/api/agents/${name}/guardrail`);
export const runAgentRollback = (name) => post(`/api/agents/${name}/rollback`);

export const fetchSettings = () => get('/api/settings');
export const saveSettings = (settings) => post('/api/settings', settings);
export const fetchMlPredictions = () => get('/api/ml/predict/all', 20000);
export const fetchTrendPredictions = () => get('/api/ml/trend/all', 20000);
export const fetchMlOne = (ticker) => post(`/api/ml/predict/${encodeURIComponent(ticker)}`);
export const fetchTrendOne = (ticker) => post(`/api/ml/trend/predict/${encodeURIComponent(ticker)}`);
export const fetchTradeHistory = (limit = 200) => get(`/api/trades/history?limit=${limit}`);
export const fetchDailySummary = () => get('/api/trades/daily');

export const fetchMlStatus = () => get('/api/ml/status');
export const fetchTrendStatus = () => get('/api/ml/trend/status');
export const fetchMlVersions = (limit = 8) => get(`/api/ml/versions?limit=${limit}`);
export const fetchTrendVersions = (limit = 8) => get(`/api/ml/trend/versions?limit=${limit}`);
export const promoteMlVersion = (versionId) => post(`/api/ml/promote/${encodeURIComponent(versionId)}`);
export const promoteTrendVersion = (versionId) => post(`/api/ml/trend/promote/${encodeURIComponent(versionId)}`);
export const rollbackMl = () => post('/api/ml/rollback');
export const rollbackTrend = () => post('/api/ml/trend/rollback');
export const runMlWeeklyRetrain = (alsoTrainTrend = true) =>
  post(`/api/ml/weekly-retrain?also_train_trend=${alsoTrainTrend}`);
export const trainMlNow = () => post('/api/ml/train', null, 90000);
export const trainTrendNow = () => post('/api/ml/trend/train', null, 90000);
