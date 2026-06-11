import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  calculateSwap,
  calculateMultiHopSwap,
  formatNumber,
  getPriceImpactLevel,
  getTokens,
  getFeeTiers,
  updatePrices,
  livePricesLoaded,
} from './amm';
import useWallet from './hooks/useWallet';
import usePrices from './hooks/usePrices';
import WalletButton from './components/WalletButton';

// ─── Styles ─────────────────────────────────────────────────────────
const S = {
  app: {
    fontFamily: "'Inter', sans-serif",
    maxWidth: 460,
    margin: '0 auto',
    padding: '0 0 40px',
  },

  // ── Header ───────────────────────────────────────────────────────
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    fontSize: 28,
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    background: 'linear-gradient(90deg, #a78bfa, #60a5fa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },

  // ── Price banner ─────────────────────────────────────────────────
  priceBanner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
    padding: '8px 14px',
    borderRadius: 10,
    background: 'rgba(34,197,94,0.08)',
    border: '1px solid rgba(34,197,94,0.15)',
    fontSize: 12,
    color: '#4ade80',
  },
  priceBannerOffline: {
    background: 'rgba(234,179,8,0.08)',
    border: '1px solid rgba(234,179,8,0.15)',
    color: '#facc15',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: '#4ade80',
    animation: 'pulse 2s ease-in-out infinite',
  },

  // ── Cards ────────────────────────────────────────────────────────
  card: {
    background: 'rgba(30,30,45,0.85)',
    borderRadius: 20,
    padding: 24,
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(12px)',
    marginBottom: 16,
  },

  // ── Input groups ─────────────────────────────────────────────────
  inputGroup: {
    background: 'rgba(0,0,0,0.3)',
    borderRadius: 14,
    padding: '16px 18px',
    marginBottom: 8,
    border: '1px solid rgba(255,255,255,0.04)',
    transition: 'border-color 0.2s',
  },
  inputGroupFocus: {
    borderColor: 'rgba(167,139,250,0.3)',
  },
  inputLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 8,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  inputRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    fontSize: 24,
    fontWeight: 600,
    color: '#fff',
    fontFamily: "'Inter', sans-serif",
    minWidth: 0,
  },
  usdValue: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },

  // ── Token select ─────────────────────────────────────────────────
  tokenSelect: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: '8px 14px',
    cursor: 'pointer',
    color: '#fff',
    fontWeight: 600,
    fontSize: 15,
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
    userSelect: 'none',
  },
  tokenPrice: {
    fontSize: 10,
    color: '#9ca3af',
    marginLeft: 4,
  },

  // ── Swap direction button ────────────────────────────────────────
  swapButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    margin: '-4px auto',
    background: 'rgba(167,139,250,0.15)',
    border: '3px solid rgba(30,30,45,0.85)',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: 18,
    color: '#a78bfa',
    position: 'relative',
    zIndex: 2,
    transition: 'transform 0.2s',
  },

  // ── Slippage ─────────────────────────────────────────────────────
  settingsRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  slippageBtn: {
    padding: '6px 14px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.04)',
    color: '#9ca3af',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: "'Inter', sans-serif",
  },
  slippageBtnActive: {
    border: '1px solid #a78bfa',
    background: 'rgba(167,139,250,0.15)',
    color: '#a78bfa',
  },

  // ── Fee tiers ────────────────────────────────────────────────────
  feeTierSelect: {
    display: 'flex',
    gap: 6,
    marginBottom: 16,
  },
  feeTierBtn: {
    padding: '5px 10px',
    borderRadius: 6,
    border: '1px solid rgba(255,255,255,0.08)',
    background: 'rgba(255,255,255,0.03)',
    color: '#6b7280',
    fontSize: 11,
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: "'Inter', sans-serif",
  },
  feeTierBtnActive: {
    border: '1px solid #60a5fa',
    background: 'rgba(96,165,250,0.12)',
    color: '#60a5fa',
  },

  // ── Details card ─────────────────────────────────────────────────
  detailsCard: {
    background: 'rgba(0,0,0,0.25)',
    borderRadius: 14,
    padding: 16,
    marginTop: 12,
    border: '1px solid rgba(255,255,255,0.04)',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 0',
    fontSize: 13,
  },
  detailLabel: {
    color: '#9ca3af',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  detailValue: {
    color: '#e5e7eb',
    fontWeight: 500,
    textAlign: 'right',
  },
  impactBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 600,
  },
  routeTag: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 500,
    background: 'rgba(96,165,250,0.12)',
    color: '#60a5fa',
    marginLeft: 6,
  },

  // ── Swap action button ───────────────────────────────────────────
  swapBtn: {
    width: '100%',
    padding: '16px',
    borderRadius: 14,
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
    color: '#fff',
    fontSize: 16,
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: 12,
    transition: 'all 0.2s',
    fontFamily: "'Inter', sans-serif",
  },
  swapBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },

  // ── Pool info grid ───────────────────────────────────────────────
  poolInfo: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 10,
    marginTop: 12,
  },
  poolCard: {
    background: 'rgba(0,0,0,0.2)',
    borderRadius: 10,
    padding: '10px 12px',
    border: '1px solid rgba(255,255,255,0.03)',
  },
  poolLabel: {
    fontSize: 10,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 4,
  },
  poolValue: {
    fontSize: 15,
    fontWeight: 600,
    color: '#e5e7eb',
  },

  // ── Dropdown ─────────────────────────────────────────────────────
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    background: 'rgba(20,20,35,0.98)',
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.1)',
    padding: 6,
    zIndex: 100,
    maxHeight: 250,
    overflowY: 'auto',
    backdropFilter: 'blur(20px)',
    boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'background 0.15s',
    fontSize: 14,
  },

  // ── Toggle switch ────────────────────────────────────────────────
  toggleTrack: (active) => ({
    width: 36,
    height: 20,
    borderRadius: 10,
    background: active ? '#7c3aed' : 'rgba(255,255,255,0.1)',
    cursor: 'pointer',
    position: 'relative',
    transition: 'background 0.2s',
    flexShrink: 0,
  }),
  toggleKnob: (active) => ({
    width: 16,
    height: 16,
    borderRadius: '50%',
    background: '#fff',
    position: 'absolute',
    top: 2,
    left: active ? 18 : 2,
    transition: 'left 0.2s',
  }),

  // ── Footer ───────────────────────────────────────────────────────
  footer: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 12,
    color: '#4b5563',
    lineHeight: 1.6,
  },
};

// ─── Token Dropdown Component ───────────────────────────────────────
function TokenDropdown({ tokens, selected, onSelect, exclude }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);

  const filtered = tokens.filter(t => t.symbol !== exclude);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div
        style={S.tokenSelect}
        onClick={() => setOpen(!open)}
      >
        <span>{selected.icon}</span>
        <span>{selected.symbol}</span>
        <span style={{ fontSize: 10, opacity: 0.6 }}>▼</span>
      </div>
      {open && (
        <div style={S.dropdown} className="animate-in">
          {filtered.map(token => (
            <div
              key={token.symbol}
              style={S.dropdownItem}
              onClick={() => { onSelect(token); setOpen(false); }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
              onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontSize: 20 }}>{token.icon}</span>
              <div>
                <div style={{ fontWeight: 600, color: '#fff' }}>{token.symbol}</div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>{token.name}</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af' }}>
                ${formatNumber(token.price)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Mini Sparkline ─────────────────────────────────────────────────
function MiniSparkline({ data, color = '#a78bfa', height = 30 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={height} style={{ display: 'block' }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Price Banner ───────────────────────────────────────────────────
function PriceBanner({ loading, error, lastUpdated, onRefresh }) {
  const isLive = !loading && !error && lastUpdated;
  const timeAgo = lastUpdated
    ? Math.round((Date.now() - lastUpdated.getTime()) / 1000)
    : null;

  return (
    <div
      style={{
        ...S.priceBanner,
        ...(isLive ? {} : S.priceBannerOffline),
      }}
    >
      {loading ? (
        <>
          <span className="spinner" />
          Fetching live prices from CoinGecko…
        </>
      ) : error ? (
        <>
          ⚠️ CoinGecko unavailable — using fallback prices
          <button onClick={onRefresh} style={S.retryBtn}>↻</button>
        </>
      ) : (
        <>
          <span style={S.liveDot} />
          Live prices · updated {timeAgo !== null ? `${timeAgo}s ago` : 'just now'}
          <button
            onClick={onRefresh}
            style={{
              background: 'none',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              fontSize: 14,
              padding: 0,
              marginLeft: 4,
            }}
            title="Refresh now"
          >
            ↻
          </button>
        </>
      )}
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────────
export default function App() {
  const tokens = getTokens();
  const feeTiers = getFeeTiers();

  // Wallet
  const wallet = useWallet();

  // Live prices
  const { prices, loading: pricesLoading, error: pricesError, lastUpdated, refresh: refreshPrices } = usePrices();

  // Token state
  const [tokenIn, setTokenIn]               = useState(tokens[0]); // ETH
  const [tokenOut, setTokenOut]              = useState(tokens[1]); // USDC
  const [amountIn, setAmountIn]              = useState('1');
  const [slippage, setSlippage]              = useState(0.5);
  const [selectedFee, setSelectedFee]        = useState(0.003);
  const [useMultiHop, setUseMultiHop]        = useState(false);
  const [intermediate, setIntermediate]      = useState(tokens[4]); // UNI
  const [result, setResult]                  = useState(null);
  const [priceData, setPriceData]            = useState([]);
  const [inputFocused, setInputFocused]      = useState(false);

  // ── Apply live prices to AMM engine ──────────────────────────────
  useEffect(() => {
    if (prices) {
      updatePrices(prices);
    }
  }, [prices]);

  // ── Recalculate tokens list when prices change ───────────────────
  const liveTokens = useMemo(() => {
    return getTokens(); // re-read after price update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prices]);

  // ── Sync selected tokens with refreshed data ─────────────────────
  useEffect(() => {
    const fresh = getTokens();
    const freshIn = fresh.find(t => t.symbol === tokenIn.symbol) || fresh[0];
    const freshOut = fresh.find(t => t.symbol === tokenOut.symbol) || fresh[1];
    if (freshIn.price !== tokenIn.price || freshIn.reserve !== tokenIn.reserve) {
      setTokenIn(freshIn);
    }
    if (freshOut.price !== tokenOut.price || freshOut.reserve !== tokenOut.reserve) {
      setTokenOut(freshOut);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveTokens]);

  // ── Calculate swap ───────────────────────────────────────────────
  useEffect(() => {
    const amt = parseFloat(amountIn);
    if (!amt || amt <= 0) {
      setResult(null);
      return;
    }

    let swapResult;
    if (useMultiHop) {
      swapResult = calculateMultiHopSwap(
        tokenIn.symbol, tokenOut.symbol, amt, intermediate.symbol, selectedFee
      );
    } else {
      swapResult = calculateSwap(tokenIn.symbol, tokenOut.symbol, amt, selectedFee);
    }
    setResult(swapResult);

    // Generate mini chart data
    const chartData = [];
    const basePrice = tokenOut.price / tokenIn.price;
    for (let i = 0; i < 20; i++) {
      chartData.push(basePrice + (Math.random() - 0.5) * basePrice * 0.03);
    }
    setPriceData(chartData);
  }, [tokenIn, tokenOut, amountIn, selectedFee, useMultiHop, intermediate]);

  const handleSwapTokens = () => {
    setTokenIn(tokenOut);
    setTokenOut(tokenIn);
  };

  const impact = result ? getPriceImpactLevel(result.priceImpact) : null;
  const minReceived = result ? result.amountOut * (1 - slippage / 100) : 0;

  const canSwap = wallet.account && result && result.priceImpact < 50;

  return (
    <div style={S.app}>
      {/* ── Header ───────────────────────────────────────────────── */}
      <div style={S.header}>
        <div>
          <div style={S.brand}>
            <span style={S.logo}>🔄</span>
            <div>
              <div style={S.title}>DEX Swap Calculator</div>
              <div style={S.subtitle}>Uniswap V2 AMM · x × y = k</div>
            </div>
          </div>
        </div>
        <WalletButton {...wallet} />
      </div>

      {/* ── Price Status ─────────────────────────────────────────── */}
      <PriceBanner
        loading={pricesLoading}
        error={pricesError}
        lastUpdated={lastUpdated}
        onRefresh={refreshPrices}
      />

      {/* ── Main Swap Card ───────────────────────────────────────── */}
      <div style={S.card}>
        {/* Fee Tier */}
        <div style={S.inputLabel}>Fee Tier</div>
        <div style={S.feeTierSelect}>
          {feeTiers.map(ft => (
            <button
              key={ft.value}
              style={{
                ...S.feeTierBtn,
                ...(selectedFee === ft.value ? S.feeTierBtnActive : {}),
              }}
              onClick={() => setSelectedFee(ft.value)}
            >
              {ft.label}
            </button>
          ))}
        </div>

        {/* Token In */}
        <div style={{ ...S.inputGroup, ...(inputFocused ? S.inputGroupFocus : {}) }}>
          <div style={S.inputLabel}>You Pay</div>
          <div style={S.inputRow}>
            <input
              style={S.input}
              type="text"
              value={amountIn}
              onChange={e => {
                const v = e.target.value;
                if (v === '' || /^\d*\.?\d*$/.test(v)) setAmountIn(v);
              }}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder="0.0"
            />
            <TokenDropdown
              tokens={liveTokens}
              selected={tokenIn}
              onSelect={setTokenIn}
              exclude={tokenOut.symbol}
            />
          </div>
          <div style={S.usdValue}>
            ≈ ${result ? formatNumber(result.inputUSD) : '0.00'}
          </div>
        </div>

        {/* Swap Direction */}
        <div
          style={S.swapButton}
          onClick={handleSwapTokens}
          onMouseOver={e => e.currentTarget.style.transform = 'rotate(180deg)'}
          onMouseOut={e => e.currentTarget.style.transform = 'rotate(0deg)'}
        >
          ⇅
        </div>

        {/* Token Out */}
        <div style={S.inputGroup}>
          <div style={S.inputLabel}>You Receive</div>
          <div style={S.inputRow}>
            <input
              style={{ ...S.input, color: '#a78bfa' }}
              type="text"
              value={result ? result.amountOutFormatted : '0.0'}
              readOnly
              placeholder="0.0"
            />
            <TokenDropdown
              tokens={liveTokens}
              selected={tokenOut}
              onSelect={setTokenOut}
              exclude={tokenIn.symbol}
            />
          </div>
          <div style={S.usdValue}>
            ≈ ${result ? formatNumber(result.outputUSD) : '0.00'}
          </div>
        </div>

        {/* Slippage */}
        <div style={{ marginTop: 16 }}>
          <div style={S.inputLabel}>Slippage Tolerance</div>
          <div style={S.settingsRow}>
            {[0.1, 0.5, 1.0].map(s => (
              <button
                key={s}
                style={{
                  ...S.slippageBtn,
                  ...(slippage === s ? S.slippageBtnActive : {}),
                }}
                onClick={() => setSlippage(s)}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>

        {/* Multi-hop toggle */}
        <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            onClick={() => setUseMultiHop(!useMultiHop)}
            style={S.toggleTrack(useMultiHop)}
          >
            <div style={S.toggleKnob(useMultiHop)} />
          </div>
          <span style={{ fontSize: 13, color: '#9ca3af' }}>Multi-hop route</span>
          {useMultiHop && (
            <select
              style={{
                background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 6, color: '#e5e7eb', padding: '3px 8px', fontSize: 12,
                fontFamily: "'Inter', sans-serif",
              }}
              value={intermediate.symbol}
              onChange={e => setIntermediate(liveTokens.find(t => t.symbol === e.target.value))}
            >
              {liveTokens.filter(t => t.symbol !== tokenIn.symbol && t.symbol !== tokenOut.symbol).map(t => (
                <option key={t.symbol} value={t.symbol}>{t.icon} {t.symbol}</option>
              ))}
            </select>
          )}
        </div>

        {/* Swap Button */}
        <button
          style={{
            ...S.swapBtn,
            ...(!canSwap ? S.swapBtnDisabled : {}),
          }}
          onMouseOver={e => { if (canSwap) e.currentTarget.style.opacity = '0.9'; }}
          onMouseOut={e => { e.currentTarget.style.opacity = '1'; }}
          onClick={() => {
            if (!wallet.account) {
              wallet.connect();
            }
          }}
        >
          {!wallet.account
            ? '🦊 Connect Wallet to Swap'
            : !result
              ? 'Enter an amount'
              : result.priceImpact >= 50
                ? '⚠️ Price Impact Too High'
                : `Swap ${tokenIn.symbol} → ${tokenOut.symbol}`}
        </button>
      </div>

      {/* ── Swap Details ─────────────────────────────────────────── */}
      {result && (
        <div style={S.card} className="animate-in">
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: '#e5e7eb' }}>
            📊 Swap Details
            {result.route && result.route.includes('→') && result.route.split('→').length > 2 && (
              <span style={S.routeTag}>{result.route}</span>
            )}
          </div>

          <div style={S.detailsCard}>
            <div style={S.detailRow}>
              <span style={S.detailLabel}>💱 Rate</span>
              <span style={S.detailValue}>
                1 {tokenIn.symbol} = {formatNumber(result.effectiveRate, 4)} {tokenOut.symbol}
              </span>
            </div>
            <div style={S.detailRow}>
              <span style={S.detailLabel}>📉 Price Impact</span>
              <span style={S.detailValue}>
                <span style={{
                  ...S.impactBadge,
                  background: `${impact.color}20`,
                  color: impact.color,
                }}>
                  {result.priceImpactFormatted}% {impact.label}
                </span>
              </span>
            </div>
            <div style={S.detailRow}>
              <span style={S.detailLabel}>💰 LP Fee</span>
              <span style={S.detailValue}>
                {result.feeAmountFormatted} {tokenIn.symbol}
                <span style={{ fontSize: 11, color: '#6b7280', marginLeft: 4 }}>
                  (${formatNumber(result.feeUSD)})
                </span>
              </span>
            </div>
            <div style={S.detailRow}>
              <span style={S.detailLabel}>🔒 Min. Received</span>
              <span style={S.detailValue}>
                {formatNumber(minReceived, 6)} {tokenOut.symbol}
              </span>
            </div>
            <div style={S.detailRow}>
              <span style={S.detailLabel}>🎯 Execution Price</span>
              <span style={S.detailValue}>
                ${formatNumber(result.pricePerToken, 4)} / {tokenOut.symbol}
              </span>
            </div>
          </div>

          {/* Pool Info */}
          <div style={S.poolInfo}>
            <div style={S.poolCard}>
              <div style={S.poolLabel}>{tokenIn.symbol} Reserve</div>
              <div style={S.poolValue}>{formatNumber(tokenIn.reserve, 0)}</div>
            </div>
            <div style={S.poolCard}>
              <div style={S.poolLabel}>{tokenOut.symbol} Reserve</div>
              <div style={S.poolValue}>{formatNumber(tokenOut.reserve, 0)}</div>
            </div>
            <div style={S.poolCard}>
              <div style={S.poolLabel}>Pool k Value</div>
              <div style={S.poolValue}>{formatNumber(tokenIn.reserve * tokenOut.reserve, 0)}</div>
            </div>
            <div style={S.poolCard}>
              <div style={S.poolLabel}>Price Chart</div>
              <MiniSparkline data={priceData} color={impact.color} />
            </div>
          </div>
        </div>
      )}

      {/* ── Footer ───────────────────────────────────────────────── */}
      <div style={S.footer}>
        DEX Swap Calculator · Uniswap V2 AMM Simulation<br />
        {livePricesLoaded()
          ? 'Prices from CoinGecko · '
          : 'Fallback prices · '}
        {wallet.account && `Connected: ${wallet.shortAddress} · `}
        For educational purposes only · Not financial advice
      </div>
    </div>
  );
}
