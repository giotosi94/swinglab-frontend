import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

function n(id, label, x, y, color, sub, role) {
  return {
    id,
    position: { x, y },
    data: {
      label: (
        <div style={{ textAlign: 'left', minWidth: 132 }}>
          {role && (
            <div style={{
              color, fontSize: 9, fontWeight: 800, letterSpacing: 0.8,
              textTransform: 'uppercase', marginBottom: 4,
            }}>{role}</div>
          )}
          <div style={{ color: '#f8fafc', fontWeight: 800, fontSize: 13, lineHeight: 1.2 }}>{label}</div>
          {sub && <div style={{ color: '#94a3b8', fontSize: 10.5, fontWeight: 500, marginTop: 4, lineHeight: 1.35 }}>{sub}</div>}
        </div>
      ),
    },
    style: {
      borderRadius: 14,
      padding: '12px 14px',
      background: '#0c1220',
      border: `1px solid ${color}55`,
      borderLeft: `3px solid ${color}`,
      boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
      width: 168,
    },
  };
}

function e(id, source, target, label) {
  return {
    id,
    source,
    target,
    label,
    style: { stroke: '#475569', strokeWidth: 1.4 },
    labelStyle: { fill: '#cbd5e1', fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: '#0c1220', fillOpacity: 0.95 },
    labelBgPadding: [6, 3],
    markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b', width: 14, height: 14 },
  };
}

function MapShell({ height = 420, children }) {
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
    n('macro', 'MacroAnalyst', 20, 40, '#22d3ee', 'Regime e esposizione', 'Contesto'),
    n('alpha', 'AlphaStrategist', 250, 40, '#3b82f6', 'Canali e candidati', 'Selezione'),
    n('risk', 'RiskManager', 480, 40, '#ef4444', 'Size, limiti, slot', 'Capitale'),
    n('exec', 'Executor', 710, 40, '#f59e0b', 'Ordini Alpaca', 'Esecuzione'),
    n('apm', 'APM', 480, 190, '#22c55e', 'Stop, target, trailing', 'Gestione'),
    n('brief', 'Desk + Telegram', 710, 190, '#a78bfa', 'Narrativa e alert', 'Output'),
  ], []);

  const edges = useMemo(() => [
    e('e1', 'macro', 'alpha', 'contesto'),
    e('e2', 'alpha', 'risk', 'candidati'),
    e('e3', 'risk', 'exec', 'approved'),
    e('e4', 'exec', 'apm', 'fill'),
    e('e5', 'apm', 'brief', 'stato'),
    e('e6', 'alpha', 'brief', 'watch'),
  ], []);

  return (
    <MapShell height={340}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.35} maxZoom={1.4} proOptions={{ hideAttribution: true }} nodesDraggable elementsSelectable>
        <Background color="#1e293b" gap={22} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </MapShell>
  );
}

export function AgentsMap() {
  const nodes = useMemo(() => [
    n('m', 'MacroAnalyst', 16, 30, '#22d3ee', 'Non ordina. Dice il regime.', '1'),
    n('a', 'AlphaStrategist', 220, 30, '#3b82f6', 'Non dimensiona. Sceglie i titoli.', '2'),
    n('r', 'RiskManager', 424, 30, '#ef4444', 'Non cerca alpha. Autorizza il size.', '3'),
    n('e', 'Executor', 628, 30, '#f59e0b', 'Non decide. Manda l’ordine.', '4'),
    n('p', 'APM', 220, 190, '#22c55e', 'Non apre idee. Gestisce il libro.', '5'),
    n('x', 'Max', 424, 190, '#eab308', 'Base, POC, candela daily. Non compra sui massimi.', 'Canale'),
  ], []);

  const edges = useMemo(() => [
    e('a1', 'm', 'a'),
    e('a2', 'a', 'r'),
    e('a3', 'r', 'e'),
    e('a4', 'e', 'p'),
    e('a5', 'x', 'a', 'sequenza'),
  ], []);

  return (
    <MapShell height={360}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.35} maxZoom={1.4} proOptions={{ hideAttribution: true }} nodesDraggable elementsSelectable>
        <Background color="#1e293b" gap={22} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </MapShell>
  );
}

export function MaxMap() {
  const nodes = useMemo(() => [
    n('s', 'Prezzo fermo', 16, 24, '#22d3ee', 'Niente nuovi minimi', '1'),
    n('m', 'Momentum', 210, 24, '#3b82f6', 'La discesa ha girato', '2'),
    n('v', 'Base volumi', 404, 24, '#22c55e', 'Accumulo sul minimo', '3'),
    n('p', 'Shift POC', 598, 24, '#a78bfa', 'Il valore sale', '4'),
    n('c', 'Candela daily', 16, 170, '#f59e0b', 'Chiude sopra la mensola', '5'),
    n('h', 'Non sui massimi', 210, 170, '#ef4444', 'Oltre il 15% dal picco', 'Veto'),
    n('t', 'Timing 4h', 404, 170, '#eab308', 'Solo se il daily ha rotto', 'Dopo'),
    n('b', 'Buy', 598, 170, '#22c55e', 'Lista e Telegram uguali', 'Ingresso'),
  ], []);

  const edges = useMemo(() => [
    e('m1', 's', 'm'),
    e('m2', 'm', 'v'),
    e('m3', 'v', 'p'),
    e('m4', 'p', 'c'),
    e('m5', 'c', 'h'),
    e('m6', 'h', 't'),
    e('m7', 't', 'b'),
  ], []);

  return (
    <MapShell height={340}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.35} maxZoom={1.4} proOptions={{ hideAttribution: true }} nodesDraggable elementsSelectable>
        <Background color="#1e293b" gap={22} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </MapShell>
  );
}

export function StackMap() {
  const nodes = useMemo(() => [
    n('fe', 'Frontend', 180, 16, '#22d3ee', 'React · Vercel', 'UI'),
    n('api', 'Backend', 180, 140, '#3b82f6', 'FastAPI · Render', 'API'),
    n('db', 'MongoDB', 16, 264, '#22c55e', 'Barre, stato, trade', 'Dati'),
    n('br', 'Alpaca', 180, 264, '#f59e0b', 'Paper · 23/5', 'Broker'),
    n('ml', 'ML + LLM', 344, 264, '#a78bfa', 'Score e desk brief', 'Supporto'),
  ], []);

  const edges = useMemo(() => [
    e('s1', 'fe', 'api'),
    e('s2', 'api', 'db'),
    e('s3', 'api', 'br'),
    e('s4', 'api', 'ml'),
  ], []);

  return (
    <MapShell height={400}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.4} maxZoom={1.4} proOptions={{ hideAttribution: true }} nodesDraggable elementsSelectable>
        <Background color="#1e293b" gap={22} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </MapShell>
  );
}

export function RiskMap() {
  const nodes = useMemo(() => [
    n('c', 'Candidato', 180, 16, '#22c55e', 'Max, Alpha o Trend', 'Ingresso'),
    n('l', 'Loss limits', 16, 150, '#ef4444', 'Se stopped, niente nuovi buy', '1'),
    n('p', 'Portafoglio', 180, 150, '#f59e0b', 'Max posizioni e settore', '2'),
    n('s', 'Slot canale', 344, 150, '#a78bfa', 'MAX e TREND hanno un tetto', '3'),
    n('ok', 'Approved', 180, 284, '#22c55e', 'Size e ordine', 'Esito'),
  ], []);

  const edges = useMemo(() => [
    e('r1', 'c', 'l'),
    e('r2', 'c', 'p'),
    e('r3', 'c', 's'),
    e('r4', 'l', 'ok'),
    e('r5', 'p', 'ok'),
    e('r6', 's', 'ok'),
  ], []);

  return (
    <MapShell height={400}>
      <ReactFlow nodes={nodes} edges={edges} fitView minZoom={0.4} maxZoom={1.4} proOptions={{ hideAttribution: true }} nodesDraggable elementsSelectable>
        <Background color="#1e293b" gap={22} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </MapShell>
  );
}
