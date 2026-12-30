import React, { useEffect, useState } from 'react';
import {
  fetchMlVersions,
  fetchTrendVersions,
  promoteMlVersion,
  promoteTrendVersion,
  rollbackMl,
  rollbackTrend,
  trainMlNow,
  trainTrendNow,
} from '../utils/api';

const COLORS = {
  panel: '#0f172a', panel2: '#172235', border: '#23324a',
  text: '#f8fafc', muted: '#8da0ba', green: '#22c55e',
  red: '#ef4444', blue: '#3b82f6', orange: '#f97316',
};

const panel = { background: COLORS.panel, border: `1px solid ${COLORS.border}`, borderRadius: 14 };
const compactCard = { background: COLORS.panel2, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 12 };

function formatDate(value) {
  if (!value) return 'Mai';
  const normalized = typeof value === 'string' && !value.endsWith('Z') ? `${value}Z` : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('it-IT');
}

export default function MlModelsPanel({ embedded = false }) {
  const [mlXgb, setMlXgb] = useState({ production: null, versions: [] });
  const [mlTrend, setMlTrend] = useState({ production: null, versions: [] });
  const [mlBusy, setMlBusy] = useState(false);
  const [mlMsg, setMlMsg] = useState(null);

  async function load() {
    const [xgbVers, trendVers] = await Promise.all([
      fetchMlVersions(6),
      fetchTrendVersions(6),
    ]);
    setMlXgb({ production: xgbVers?.production || null, versions: xgbVers?.versions || [] });
    setMlTrend({ production: trendVers?.production || null, versions: trendVers?.versions || [] });
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, []);

  async function handlePromote(family, versionId) {
    setMlBusy(true);
    setMlMsg(null);
    try {
      const res = family === 'trend'
        ? await promoteTrendVersion(versionId)
        : await promoteMlVersion(versionId);
      if (!res || res.error || res.promoted === false) {
        setMlMsg({ type: 'error', text: res?.error || 'Promote fallito' });
      } else {
        setMlMsg({ type: 'ok', text: res.message || `${versionId} promossa` });
        await load();
      }
    } catch (e) {
      setMlMsg({ type: 'error', text: String(e?.message || e) });
    } finally {
      setMlBusy(false);
    }
  }

  async function handleRollback(family) {
    setMlBusy(true);
    setMlMsg(null);
    try {
      const res = family === 'trend' ? await rollbackTrend() : await rollbackMl();
      if (!res || res.error || res.rolled_back === false) {
        setMlMsg({ type: 'error', text: res?.error || 'Rollback fallito' });
      } else {
        setMlMsg({ type: 'ok', text: res.message || `Rollback a ${res.to}` });
        await load();
      }
    } catch (e) {
      setMlMsg({ type: 'error', text: String(e?.message || e) });
    } finally {
      setMlBusy(false);
    }
  }

  async function handleRetrain() {
    setMlBusy(true);
    setMlMsg(null);
    try {
      const res = await trainMlNow();
      if (!res || res.error || res.status === 'error') {
        setMlMsg({ type: 'error', text: res?.error || 'Train fallito o scaduto. Riprova.' });
      } else {
        await trainTrendNow().catch(() => null);
        const folds = (res.folds || []).length;
        setMlMsg({
          type: 'ok',
          text: `Validato · ${res.version || '?'} · walk-forward ${res.accuracy}% su ${folds} finestre`,
        });
        await load();
      }
    } catch (e) {
      setMlMsg({ type: 'error', text: String(e?.message || e) });
    } finally {
      setMlBusy(false);
    }
  }

  function VersionList({ family, data, accent }) {
    const prodLabel = data.production?.active_version
      || (data.production?.legacy ? 'legacy' : '—');
    return (
      <div style={compactCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ color: accent, fontWeight: 800, fontSize: 12 }}>
            {family === 'xgboost' ? 'Guadagno o perdita' : 'Direzione a 5 giorni'}
          </div>
          <button
            onClick={() => handleRollback(family)}
            disabled={mlBusy || !data.production?.previous_version}
            style={{
              background: 'transparent', color: COLORS.muted,
              border: `1px solid ${COLORS.border}`, borderRadius: 6,
              padding: '4px 8px', fontSize: 10,
              cursor: mlBusy ? 'wait' : 'pointer',
            }}
          >
            Rollback
          </button>
        </div>
        <div style={{ fontSize: 11, color: COLORS.muted, lineHeight: 1.7, marginBottom: 8 }}>
          <div>Versione in uso: <strong style={{ color: COLORS.text }}>{prodLabel}</strong></div>
          {data.production?.metadata?.accuracy != null && (
            <div>
              {data.production.metadata.validation === 'walk_forward' ? 'Walk-forward' : 'Split casuale'}:{' '}
              <strong style={{ color: COLORS.green }}>{data.production.metadata.accuracy}%</strong>
              {data.production.metadata.precision != null && ` · precisione ${data.production.metadata.precision}%`}
            </div>
          )}
          {data.production?.metadata?.validation === 'walk_forward' && (
            <div style={{ marginTop: 6 }}>
              {(data.production.metadata.folds || []).map((fold, index) => (
                <div key={index}>
                  Finestra {index + 1}: {fold.accuracy}% su {fold.n_test} {family === 'trend' ? 'campioni' : 'trade'}{fold.precision != null ? ` · precisione ${fold.precision}%` : ''}
                </div>
              ))}
              {family === 'trend' && data.production.metadata.class_accuracy && (
                <div>
                  Su {data.production.metadata.class_accuracy.UP ?? '–'}% · fermo {data.production.metadata.class_accuracy.FLAT ?? '–'}% · giù {data.production.metadata.class_accuracy.DOWN ?? '–'}%
                </div>
              )}
              {data.production.metadata.precision_stability != null && (
                <div>Stabilità precisione: ±{data.production.metadata.precision_stability}</div>
              )}
            </div>
          )}
          {family === 'xgboost' && data.production?.metadata?.validation !== 'walk_forward' && (
            <div style={{ color: COLORS.orange, marginTop: 4 }}>
              Questo numero è lo split vecchio. Allena per avere il walk-forward.
            </div>
          )}
          {family === 'xgboost' && data.production?.metadata?.feature_importance && (
            <div style={{ marginTop: 8, paddingTop: 6, borderTop: `1px solid ${COLORS.border}` }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Cosa pesa</div>
              {Object.entries(data.production.metadata.feature_importance)
                .filter(([, value]) => value > 0)
                .slice(0, 6)
                .map(([name, value]) => (
                  <div key={name}>{name}: {(value * 100).toFixed(1)}%</div>
                ))}
              <div style={{ marginTop: 4, color: data.production.metadata.feature_importance.poc_shift_significant > 0 ? COLORS.green : COLORS.orange }}>
                Shift POC: {((data.production.metadata.feature_importance.poc_shift_significant || 0) * 100).toFixed(1)}%
              </div>
            </div>
          )}
          {data.production?.previous_version && (
            <div>previous: <strong style={{ color: COLORS.text }}>{data.production.previous_version}</strong></div>
          )}
        </div>
        {(data.versions || []).slice(0, 5).map((v) => (
          <div
            key={v._id}
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
              padding: '6px 0', borderTop: `1px solid ${COLORS.border}`, fontSize: 11,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <span style={{ color: v.is_production ? COLORS.green : COLORS.text, fontWeight: 700 }}>{v._id}</span>
              {v.is_production && <span style={{ color: COLORS.green, marginLeft: 6, fontSize: 10 }}>PROD</span>}
              <div style={{ color: COLORS.muted, fontSize: 10 }}>
                {v.metadata?.accuracy != null ? `${v.metadata.accuracy}%` : '—'}
                {v.created_at ? ` · ${formatDate(v.created_at)}` : ''}
              </div>
            </div>
            {!v.is_production && (
              <button
                onClick={() => handlePromote(family, v._id)}
                disabled={mlBusy}
                style={{
                  background: `${accent}18`, color: accent,
                  border: `1px solid ${accent}44`, borderRadius: 6,
                  padding: '4px 8px', fontSize: 10, fontWeight: 700,
                  cursor: mlBusy ? 'wait' : 'pointer', flexShrink: 0,
                }}
              >
                Promote
              </button>
            )}
          </div>
        ))}
        {!(data.versions || []).length && (
          <div style={{ fontSize: 11, color: COLORS.muted }}>
            Nessuna versione ancora. Lancia un train o attendi il cron domenicale.
          </div>
        )}
      </div>
    );
  }

  return (
    <section style={embedded ? {} : { ...panel, padding: 16, marginBottom: 14, borderLeft: `3px solid ${COLORS.blue}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {!embedded && (
          <div>
            <div style={{ color: COLORS.blue, fontSize: 10, fontWeight: 800, letterSpacing: 1.2, textTransform: 'uppercase' }}>
              Modelli
            </div>
            <h3 style={{ margin: '4px 0 6px', fontSize: 16 }}>Due modelli, un voto ciascuno</h3>
          </div>
        )}
        <button
          onClick={handleRetrain}
          disabled={mlBusy}
          style={{
            background: mlBusy ? COLORS.panel2 : `${COLORS.blue}22`,
            color: COLORS.text,
            border: `1px solid ${COLORS.blue}66`,
            borderRadius: 8,
            padding: '10px 14px',
            cursor: mlBusy ? 'wait' : 'pointer',
            fontWeight: 700,
            fontSize: 12,
          }}
        >
          {mlBusy ? 'Alleno…' : 'Allena e valida'}
        </button>
      </div>

      {mlMsg && (
        <div style={{
          marginTop: 10, padding: '8px 12px', borderRadius: 8, fontSize: 11,
          background: mlMsg.type === 'ok' ? `${COLORS.green}15` : `${COLORS.red}15`,
          border: `1px solid ${mlMsg.type === 'ok' ? COLORS.green : COLORS.red}44`,
          color: mlMsg.type === 'ok' ? COLORS.green : COLORS.red,
        }}>
          {mlMsg.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12, marginTop: 14 }}>
        <VersionList family="xgboost" data={mlXgb} accent={COLORS.blue} />
        <VersionList family="trend" data={mlTrend} accent={COLORS.orange} />
      </div>
    </section>
  );
}
