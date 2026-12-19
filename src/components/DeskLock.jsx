import React, { useEffect, useState } from 'react';
import { API } from '../utils/constants';

export default function DeskLock({ children }) {
  const [state, setState] = useState({ required: false, ready: false, fingerprint: false });
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [token, setToken] = useState(() => localStorage.getItem('swinglab_desk') || '');

  useEffect(() => {
    fetch(`${API}/api/auth/status`)
      .then((r) => r.json())
      .then((d) => setState({ required: !!d.required, fingerprint: !!d.fingerprint, ready: true }))
      .catch(() => setState({ required: false, ready: true, fingerprint: false }));
  }, []);

  if (!state.ready) return null;
  if (!state.required || token) return children;

  const login = async () => {
    setError('');
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) { setError('Password sbagliata'); return; }
    const data = await res.json();
    localStorage.setItem('swinglab_desk', data.token);
    setToken(data.token);
  };

  const fingerprint = async () => {
    setError('');
    try {
      const opt = await fetch(`${API}/api/auth/webauthn/login-options`, { method: 'POST' }).then((r) => r.json());
      const cred = await navigator.credentials.get({
        publicKey: {
          challenge: Uint8Array.from(atob(opt.challenge), (c) => c.charCodeAt(0)),
          userVerification: 'required',
        },
      });
      const res = await fetch(`${API}/api/auth/webauthn/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cred.id }),
      });
      if (!res.ok) { setError('Impronta non riconosciuta'); return; }
      const data = await res.json();
      localStorage.setItem('swinglab_desk', data.token);
      setToken(data.token);
    } catch (e) {
      setError('Impronta non disponibile');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#070b14', color: '#f8fafc', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 360 }}>
        <div style={{ fontSize: 12, letterSpacing: 1.4, color: '#7dd3fc' }}>SWINGLAB</div>
        <h1 style={{ margin: '8px 0 16px', fontSize: 28 }}>Accesso</h1>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid #1e293b', background: '#0f172a', color: '#f8fafc' }} />
        <button onClick={login} style={{ marginTop: 12, width: '100%', padding: 12, borderRadius: 12, border: 0, background: '#38bdf8', fontWeight: 800 }}>Entra</button>
        {state.fingerprint && <button onClick={fingerprint} style={{ marginTop: 8, width: '100%', padding: 12, borderRadius: 12, border: '1px solid #1e293b', background: 'transparent', color: '#f8fafc' }}>Impronta</button>}
        {error && <div style={{ marginTop: 10, color: '#f87171', fontSize: 13 }}>{error}</div>}
      </div>
    </div>
  );
}
