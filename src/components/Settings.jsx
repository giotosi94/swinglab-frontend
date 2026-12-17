import React, { useState } from 'react';
import TradingChannels from './TradingChannels';
import { C, PageHeader, Card } from './ui';

export default function Settings({ settings, setSettings, saveSettings, settingsSaving }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [dirtyFields, setDirtyFields] = useState({});

  return (
    <div>
      <PageHeader eyebrow="Configurazione" title="Settings" />
      <TradingChannels />

      <div style={{ background: '#0f172a', border: '1px solid rgba(148,163,184,0.12)', borderRadius: 16, padding: 16, marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 800, color: '#f1f5f9' }}>High-Low</div>
          <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 4 }}>Nuovi massimi meno nuovi minimi sull'universo. Spento non cambia nulla. Acceso scrive lo stato e può mandare l'alert in fascia.</div>
        </div>
        <button
          type="button"
          onClick={async () => {
            const next = !settings?.high_low_enabled;
            setSettings((prev) => ({ ...prev, high_low_enabled: next }));
            await saveSettings({ high_low_enabled: next });
          }}
          style={{ background: settings?.high_low_enabled ? '#34d399' : '#1e293b', color: settings?.high_low_enabled ? '#052e1a' : '#94a3b8', border: '1px solid rgba(148,163,184,0.25)', borderRadius: 999, padding: '10px 16px', fontWeight: 800, cursor: 'pointer' }}
        >
          {settings?.high_low_enabled ? 'Acceso' : 'Spento'}
        </button>
      </div>

      <div style={{
        background: '#0f172a',
        border: '1px solid rgba(148,163,184,0.12)',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        fontSize: 12.5,
        color: '#94a3b8',
        lineHeight: 1.6,
      }}>
        Il rischio è gestito dal <strong style={{ color: '#f1f5f9' }}>RiskManager</strong>
        (DPS × Kelly, limiti di portafoglio, slot Max/Trend, sleeve metalli).
        I canali sopra controllano cosa può tradare in live.
        Qui sotto puoi regolare i singoli parametri se serve.
      </div>

      {/* AVANZATO */}
      <div style={{
        background: '#0f172a',
        border: '1px solid rgba(148,163,184,0.12)',
        borderRadius: 16,
        overflow: 'hidden',
        marginTop: 8,
      }}>
        <div
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            padding: 16,
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#1e293b',
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>🔧 Impostazioni Avanzate</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              Modifica manualmente ogni parametro
            </div>
          </div>
          <span style={{ fontSize: 20, color: '#94a3b8' }}>
            {showAdvanced ? '▼' : '▶'}
          </span>
        </div>

        {showAdvanced && (
          <div style={{ padding: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              {Object.entries(settings || {}).map(([key, value]) => {
                if (key === '_id' || key === 'starting_capital' || key === 'active_preset' || key === 'high_low_enabled') return null;
                return (
                  <div key={key} style={{ background: '#1e293b', padding: 10, borderRadius: 6 }}>
                    <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 4 }}>
                      {key}
                    </div>
                    <input
                      type={typeof value === 'number' ? 'number' : 'text'}
                      value={value}
                      step={typeof value === 'number' && value < 1 ? 0.01 : 1}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const nextValue = typeof value === 'number'
                          ? (raw === '' || raw === '-' ? raw : Number(raw))
                          : raw;
                        setSettings((previous) => ({ ...previous, [key]: nextValue }));
                        setDirtyFields((previous) => ({ ...previous, [key]: nextValue }));
                      }}
                      style={{
                        width: '100%',
                        padding: 6,
                        background: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: 4,
                        color: 'white',
                        fontSize: 12,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <button
              onClick={async () => {
                if (Object.keys(dirtyFields).length === 0) return;
                const ok = await saveSettings(dirtyFields);
                if (ok) setDirtyFields({});
              }}
              disabled={settingsSaving || Object.keys(dirtyFields).length === 0}
              style={{
                marginTop: 16,
                padding: '10px 24px',
                background: Object.keys(dirtyFields).length === 0 ? '#334155' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              {settingsSaving ? 'Salvando...' : `💾 Salva ${Object.keys(dirtyFields).length} modifiche`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
