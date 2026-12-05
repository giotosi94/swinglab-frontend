import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const nodeBase = {
  borderRadius: 12,
  padding: '10px 14px',
  fontSize: 11,
  fontWeight: 700,
  color: '#f1f5f9',
  border: '1px solid #334155',
  minWidth: 120,
  textAlign: 'center',
  boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
};

function n(id, label, x, y, color, sub) {
  return {
    id,
    position: { x, y },
    data: {
      label: (
        <div>
          <div style={{ color, fontWeight: 800 }}>{label}</div>
          {sub && <div style={{ color: '#94a3b8', fontSize: 9.5, fontWeight: 500, marginTop: 3 }}>{sub}</div>}
        </div>
      ),
    },
    style: {
      ...nodeBase,
      background: `linear-gradient(145deg, ${color}22, #0f172a)`,
      borderColor: `${color}88`,
      boxShadow: `0 0 20px ${color}22, 0 8px 24px rgba(0,0,0,0.35)`,
    },
  };
}

function e(id, source, target, label) {
  return {
    id,
    source,
    target,
    label,
    animated: true,
    style: { stroke: '#64748b', strokeWidth: 1.6 },
    labelStyle: { fill: '#94a3b8', fontSize: 9, fontWeight: 600 },
    labelBgStyle: { fill: '#0f172a', fillOpacity: 0.9 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b', width: 16, height: 16 },
  };
}

function MapShell({ height = 360, children }) {
  return (
    <div style={{
      height,
      borderRadius: 16,
      overflow: 'hidden',
      border: '1px solid #1e293b',
      background: '#070b14',
    }}>
      {children}
    </div>
  );
}

export function PipelineMap() {
  const nodes = useMemo(() => [
    n('alpaca', 'Alpaca', 20, 20, '#22d3ee', 'equity · positions'),
    n('macro', 'MacroAnalyst', 20, 110, '#3b82f6', 'regime · exposure'),
    n('alpha', 'AlphaStrategist', 20, 200, '#22c55e', 'confluence · channels'),
    n('risk', 'RiskManager', 20, 290, '#ef4444', 'DPS · Kelly · limits'),
    n('apm', 'APM', 220, 290, '#f59e0b', 'stops · scale-out'),
    n('exec', 'Executor', 20, 380, '#ec4899', 'orders · reconcile'),
    n('brief', 'Desk Brief', 220, 380, '#a78bfa', 'LLM · Telegram'),
    n('mongo', 'MongoDB', 220, 110, '#14b8a6', 'features · state'),
    n('tick', 'Positions tick', 220, 200, '#eab308', '23/5 · ~15 min'),
  ], []);

  const edges = useMemo(() => [
    e('e1', 'alpaca', 'macro', 'snapshot'),
    e('e2', 'macro', 'alpha', 'context'),
    e('e3', 'alpha', 'risk', 'candidates'),
    e('e4', 'risk', 'exec', 'approved'),
    e('e5', 'risk', 'apm', 'book'),
    e('e6', 'apm', 'exec', 'exits'),
    e('e7', 'exec', 'brief', 'fills'),
    e('e8', 'mongo', 'alpha', 'features'),
    e('e9', 'tick', 'apm', 'force APM'),
    e('e10', 'alpaca', 'tick', 'session'),
  ], []);

  return (
    <MapShell height={480}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        minZoom={0.4}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        nodesDraggable
        elementsSelectable
      >
        <Background color="#1e293b" gap={18} size={1} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={() => '#334155'}
          maskColor="rgba(7,11,20,0.75)"
          style={{ background: '#0f172a' }}
        />
      </ReactFlow>
    </MapShell>
  );
}

export function StackMap() {
  const nodes = useMemo(() => [
    n('fe', 'Frontend', 160, 10, '#22d3ee', 'React · Vercel'),
    n('api', 'Backend API', 160, 110, '#3b82f6', 'FastAPI · Render'),
    n('db', 'MongoDB', 40, 220, '#22c55e', 'assets · trades'),
    n('broker', 'Alpaca Paper', 280, 220, '#f59e0b', 'orders · 23/5'),
    n('llm', 'LLM chain', 40, 330, '#a78bfa', 'Gemini→Groq→Cerebras'),
    n('ml', 'ML models', 280, 330, '#ec4899', 'setup · trend'),
  ], []);

  const edges = useMemo(() => [
    e('s1', 'fe', 'api', 'HTTPS'),
    e('s2', 'api', 'db', 'read/write'),
    e('s3', 'api', 'broker', 'trade'),
    e('s4', 'api', 'llm', 'desk brief'),
    e('s5', 'api', 'ml', 'scores'),
    e('s6', 'db', 'api', 'features'),
  ], []);

  return (
    <MapShell height={420}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.45} maxZoom={1.5} proOptions={{ hideAttribution: true }}>
        <Background color="#1e293b" gap={18} size={1} />
        <Controls showInteractive={false} />
        <MiniMap nodeColor={() => '#334155'} maskColor="rgba(7,11,20,0.75)" style={{ background: '#0f172a' }} />
      </ReactFlow>
    </MapShell>
  );
}

export function RiskMap() {
  const nodes = useMemo(() => [
    n('cand', 'Candidato', 160, 10, '#22c55e', 'Alpha / Max / Trend'),
    n('loss', 'Loss limits', 20, 110, '#ef4444', 'stopped?'),
    n('pos', 'Portfolio', 160, 110, '#f59e0b', 'max / sector / open'),
    n('ch', 'Channel slots', 300, 110, '#a78bfa', 'MAX/TREND live'),
    n('rr', 'R/R + size', 80, 210, '#3b82f6', 'DPS × Kelly'),
    n('met', 'Metals 10%', 240, 210, '#eab308', 'GLD+SLV room'),
    n('ok', 'APPROVED', 160, 310, '#22c55e', '→ Executor'),
  ], []);

  const edges = useMemo(() => [
    e('r1', 'cand', 'loss'),
    e('r2', 'cand', 'pos'),
    e('r3', 'cand', 'ch'),
    e('r4', 'loss', 'rr', 'ok'),
    e('r5', 'pos', 'rr', 'ok'),
    e('r6', 'ch', 'met', 'ok'),
    e('r7', 'rr', 'ok', 'size'),
    e('r8', 'met', 'ok', 'clamp'),
  ], []);

  return (
    <MapShell height={400}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.45} maxZoom={1.5} proOptions={{ hideAttribution: true }}>
        <Background color="#1e293b" gap={18} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </MapShell>
  );
}
