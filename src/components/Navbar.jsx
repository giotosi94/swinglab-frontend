import React, { useState, useEffect, useRef } from 'react';
import { NAV_ITEMS, API_URL } from '../utils/constants';
import { getRegimeColor } from '../utils/helpers';
import { fetchAllTickers } from '../utils/api';

export default function Navbar({
  view, setView, searchQuery, setSearchQuery, handleSearch,
  searching, traderData, setSelectedStock, setSelectedSector,
}) {
  const [allTickers, setAllTickers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
    const searchRef = useRef(null);
  const dropdownRef = useRef(null);
  const [systemOnline, setSystemOnline] = useState(false);
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(API_URL + '/api/data/autotrader');
        setSystemOnline(res.ok);
      } catch {
        setSystemOnline(false);
      }
    };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);

  // Load ticker list once
  useEffect(() => {
    fetchAllTickers()
      .then(data => {
        if (data && data.tickers) {
          setAllTickers(data.tickers);
        }
      })
      .catch(() => {});
  }, []);

  // Filter tickers based on search query
  const filteredTickers = React.useMemo(() => {
    if (!searchQuery || searchQuery.length < 1) return [];
    const q = searchQuery.toLowerCase().trim();
    return allTickers
      .filter(t =>
        t.ticker.toLowerCase().startsWith(q) ||
        t.name.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        // Priorità: ticker che iniziano con query
        const aStarts = a.ticker.toLowerCase().startsWith(q);
        const bStarts = b.ticker.toLowerCase().startsWith(q);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return a.ticker.localeCompare(b.ticker);
      })
      .slice(0, 8);
  }, [searchQuery, allTickers]);

  // Reset selected index when filter changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        searchRef.current && !searchRef.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectTicker = (ticker) => {
    setSearchQuery(ticker);
    setShowDropdown(false);
    // Trigger search
    setTimeout(() => handleSearch(ticker), 50);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown || filteredTickers.length === 0) {
      if (e.key === 'Enter') handleSearch();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filteredTickers.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredTickers[selectedIndex]) {
        handleSelectTicker(filteredTickers[selectedIndex].ticker);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  // Highlight matching characters
  const highlightMatch = (text, query, active) => {
    if (!text) return null;
    if (!query) return text;
    const q = query.toLowerCase();
    const idx = text.toLowerCase().indexOf(q);
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span style={{ color: active ? '#fde68a' : '#93c5fd', fontWeight: 800 }}>
          {text.slice(idx, idx + q.length)}
        </span>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #0c1220 100%)',
        borderBottom: '1px solid rgba(148,163,184,0.12)',
        padding: '12px 22px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        position: 'relative',
      }}
    >
      {/* Logo + version + regime */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 21, fontWeight: 900, letterSpacing: -0.4, background: "linear-gradient(90deg,#f8fafc,#a5b4fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>SwingLab</span>
        <span
          style={{
            fontSize: 11,
            color: '#8b5cf6',
            background: 'linear-gradient(135deg, #8b5cf620 0%, #3b82f620 100%)',
            padding: '3px 10px',
            borderRadius: 6,
            fontWeight: 700,
            border: '1px solid #8b5cf644',
            letterSpacing: 0.5,
          }}
        >
          v5.0 · Giovanni
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: systemOnline ? '#22c55e' : '#ef4444', boxShadow: systemOnline ? '0 0 8px #22c55e' : 'none' }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8' }}>{systemOnline ? 'Attivo' : 'Offline'}</span>
        </span>
        {traderData?.market?.regime && (
          <span
            style={{
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 6,
              fontWeight: 600,
              background: getRegimeColor(traderData.market.regime) + '20',
              color: getRegimeColor(traderData.market.regime),
            }}
          >
            {traderData.market.regime}
            {traderData.market.confidence ? ` ${traderData.market.confidence}%` : ''}
          </span>
        )}
      </div>

      {/* Navigation buttons */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {NAV_ITEMS.map((n) => (
          <button
            key={n.id}
            onClick={() => {
              setView(n.id);
              setSelectedStock(null);
              setSelectedSector(null);
            }}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600,
              background: view === n.id ? '#3b82f6' : 'transparent',
              color: view === n.id ? 'white' : '#94a3b8',
            }}
          >
            {n.label}
          </button>
        ))}
      </div>

      {/* 🆕 v4.2 — Search with autocomplete dropdown */}
      <div ref={searchRef} style={{ display: 'flex', gap: 6, position: 'relative', flex: narrow ? '1 1 100%' : '0 0 auto', minWidth: 0 }}>
        <input
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder="Cerca ticker..."
          style={{
            padding: '8px 10px',
            borderRadius: 6,
            border: '1px solid #334155',
            background: '#1e293b',
            color: 'white',
            fontSize: 16,
            width: narrow ? 'auto' : 200,
            flex: narrow ? 1 : undefined,
            minWidth: 0,
          }}
        />
        <button
          onClick={handleSearch}
          disabled={searching}
          style={{
            padding: '6px 10px',
            borderRadius: 6,
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          {searching ? '...' : '\uD83D\uDD0D'}
        </button>

        {/* Autocomplete Dropdown */}
        {showDropdown && filteredTickers.length > 0 && (
          <div
            ref={dropdownRef}
            style={{
              position: 'absolute',
              top: '100%',
              left: narrow ? 0 : 'auto',
              right: 0,
              marginTop: 4,
              width: narrow ? '100%' : 320,
              maxWidth: 'calc(100vw - 28px)',
              maxHeight: narrow ? 220 : 400,
              overflowY: 'auto',
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 8,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
              zIndex: 1000,
            }}
          >
            {filteredTickers.map((t, i) => (
              <div
                key={t.ticker}
                onClick={() => handleSelectTicker(t.ticker)}
                onMouseEnter={() => setSelectedIndex(i)}
                style={{
                  padding: '10px 12px',
                  cursor: 'pointer',
                  background: i === selectedIndex ? '#1e3a8a' : 'transparent',
                  borderBottom: i < filteredTickers.length - 1 ? '1px solid #1e293b' : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                  <span style={{
                    fontWeight: 800,
                    color: '#f8fafc',
                    fontSize: 14,
                    letterSpacing: 0.3,
                  }}>
                    {highlightMatch(t.ticker, searchQuery, i === selectedIndex)}
                  </span>
                  {t.name && t.name.toUpperCase() !== t.ticker.toUpperCase() && (
                    <span style={{
                      fontSize: 11,
                      color: '#cbd5e1',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {highlightMatch(t.name, searchQuery, i === selectedIndex)}
                    </span>
                  )}
                </div>
                {t.sector && (
                  <span style={{
                    fontSize: 10,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: '#0f172a',
                    color: '#94a3b8',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}>
                    {t.sector}
                  </span>
                )}
              </div>
            ))}
            <div style={{
              padding: '6px 12px',
              fontSize: 10,
              color: '#64748b',
              background: '#0f172a',
              borderTop: '1px solid #334155',
              textAlign: 'center',
            }}>
              {narrow ? 'Tocca per aprire' : '↑↓ Navigate · Enter to select · Esc to close'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
