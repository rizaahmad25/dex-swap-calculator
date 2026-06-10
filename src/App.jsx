import React, { useState, useEffect, useCallback } from 'react';
import {
  calculateSwap,
  calculateMultiHopSwap,
  formatNumber,
  getPriceImpactLevel,
  getTokens,
  getFeeTiers,
} from './amm';

// ─── Styles ───
const styles = {
  app: {
    fontFamily: "'Inter', sans-serif",
    maxWidth: 460,
    margin: '0 auto',
    padding: '0 0 40px',
  },
  header: {
    textAlign: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 32,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    background: 'linear-gradient(90deg, #a78bfa, #60a5fa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  card: {
    background: 'rgba(30,30,45,0.85)',
    borderRadius: 20,
    padding: 24,
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(12px)',
    marginBottom: 16,
  },
  inputGroup: {
    background: 'rgba(0,0,0,0.3)',
    borderRadius: 14,
    padding: '16px 18px',
    marginBottom: 8,
    border: '1px solid rgba(255,255,255,0.04)',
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
  },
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
  usdValue: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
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
  },
  slippageBtnActive: {
    border: '1px solid #a78bfa',
    background: 'rgba(167,139,250,0.15)',
    color: '#a78bfa',
  },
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
  },
  feeTierBtnActive: {
    border: '1px solid #60a5fa',
    background: 'rgba(96,165,250,0.12)',
    color: '#60a5fa',
  },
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
  miniChart: {
    marginTop: 8,
  },
};

// ─── Token Dropdown Component ───
function TokenDropdown({ tokens, selected, onSelect, exclude }) {
  const [open, setOpen] = useState(false);
  const filtered = tokens.filter(t => t.symbol !== exclude);

  return (
    <div style={{ position: 'relative' }}>
      <div
        style={styles.tokenSelect}
        onClick={() => setOpen(!open)}
      >
        <span>{selected.icon}</span>
        <span>{selected.symbol}</span>
        <span style={{ fontSize: 10, opacity: 0.6 }}>▼</span>
      </div>
      {open && (
        <div style={styles.dropdown}>
          {filtered.map(token => (
            <div
              key={token.symbol}
              style={styles.dropdownItem}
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

// ─── Mini Sparkline ───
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

// ─── Main App ───
export default function App() {
  const tokens = getTokens();
  const feeTiers = getFeeTiers();

  const [tokenIn, setTokenIn] = useState(tokens[0]); // ETH
  const [tokenOut, setTokenOut] = useState(tokens[1]); // USDC
  const [amountIn, setAmountIn] = useState('1');
  const [slippage, setSlippage] = useState(0.5);
  const [selectedFee, setSelectedFee] = useState(0.003);
  const [useMultiHop, setUseMultiHop] = useState(false);
  const [intermediate, setIntermediate] = useState(tokens[4]); // UNI
  const [result, setResult] = useState(null);
  const [priceData, setPriceData] = useState([]);

  // Calculate swap
  useEffect(() => {
    const amt = parseFloat(amountIn);
    if (!amt || amt <= 0) {
      setResult(null);
      return;
    }

    let swapResult;
    if (useMultiHop) {
      swapResult = calculateMultiHopSwap(tokenIn.symbol, tokenOut.symbol, amt, intermediate.symbol, selectedFee);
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

  return (
    <div style={styles.app}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>🔄</div>
        <div style={styles.title}>DEX Swap Calculator</div>
        <div style={styles.subtitle}>Uniswap V2 AMM Simulation • x × y = k</div>
      </div>

      {/* Main Swap Card */}
      <div style={styles.card}>
        {/* Fee Tier */}
        <div style={styles.inputLabel}>Fee Tier</div>
        <div style={styles.feeTierSelect}>
          {feeTiers.map(ft => (
            <button
              key={ft.value}
              style={{
                ...styles.feeTierBtn,
                ...(selectedFee === ft.value ? styles.feeTierBtnActive : {}),
              }}
              onClick={() => setSelectedFee(ft.value)}
            >
              {ft.label}
            </button>
          ))}
        </div>

        {/* Token In */}
        <div style={styles.inputGroup}>
          <div style={styles.inputLabel}>You Pay</div>
          <div style={styles.inputRow}>
            <input
              style={styles.input}
              type="text"
              value={amountIn}
              onChange={e => {
                const v = e.target.value;
                if (v === '' || /^\d*\.?\d*$/.test(v)) setAmountIn(v);
              }}
              placeholder="0.0"
            />
            <TokenDropdown
              tokens={tokens}
              selected={tokenIn}
              onSelect={setTokenIn}
              exclude={tokenOut.symbol}
            />
          </div>
          <div style={styles.usdValue}>
            ≈ ${result ? formatNumber(result.inputUSD) : '0.00'}
          </div>
        </div>

        {/* Swap Direction */}
        <div style={styles.swapButton} onClick={handleSwapTokens}>
          ⇅
        </div>

        {/* Token Out */}
        <div style={styles.inputGroup}>
          <div style={styles.inputLabel}>You Receive</div>
          <div style={styles.inputRow}>
            <input
              style={{ ...styles.input, color: '#a78bfa' }}
              type="text"
              value={result ? result.amountOutFormatted : '0.0'}
              readOnly
              placeholder="0.0"
            />
            <TokenDropdown
              tokens={tokens}
              selected={tokenOut}
              onSelect={setTokenOut}
              exclude={tokenIn.symbol}
            />
          </div>
          <div style={styles.usdValue}>
            ≈ ${result ? formatNumber(result.outputUSD) : '0.00'}
          </div>
        </div>

        {/* Slippage */}
        <div style={{ marginTop: 16 }}>
          <div style={styles.inputLabel}>Slippage Tolerance</div>
          <div style={styles.settingsRow}>
            {[0.1, 0.5, 1.0].map(s => (
              <button
                key={s}
                style={{
                  ...styles.slippageBtn,
                  ...(slippage === s ? styles.slippageBtnActive : {}),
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
            style={{
              width: 36, height: 20, borderRadius: 10,
              background: useMultiHop ? '#7c3aed' : 'rgba(255,255,255,0.1)',
              cursor: 'pointer', position: 'relative', transition: 'background 0.2s',
            }}
          >
            <div style={{
              width: 16, height: 16, borderRadius: '50%', background: '#fff',
              position: 'absolute', top: 2, left: useMultiHop ? 18 : 2,
              transition: 'left 0.2s',
            }} />
          </div>
          <span style={{ fontSize: 13, color: '#9ca3af' }}>Multi-hop route</span>
          {useMultiHop && (
            <select
              style={{
                background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 6, color: '#e5e7eb', padding: '3px 8px', fontSize: 12,
              }}
              value={intermediate.symbol}
              onChange={e => setIntermediate(tokens.find(t => t.symbol === e.target.value))}
            >
              {tokens.filter(t => t.symbol !== tokenIn.symbol && t.symbol !== tokenOut.symbol).map(t => (
                <option key={t.symbol} value={t.symbol}>{t.icon} {t.symbol}</option>
              ))}
            </select>
          )}
        </div>

        {/* Swap Button */}
        <button
          style={styles.swapBtn}
          onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
          onMouseOut={e => e.currentTarget.style.opacity = '1'}
        >
          {result ? `Swap ${tokenIn.symbol} → ${tokenOut.symbol}` : 'Enter an amount'}
        </button>
      </div>

      {/* Swap Details */}
      {result && (
        <div style={styles.card}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: '#e5e7eb' }}>
            📊 Swap Details
            {result.route && result.route.includes('→') && result.route.split('→').length > 2 && (
              <span style={styles.routeTag}>{result.route}</span>
            )}
          </div>

          <div style={styles.detailsCard}>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>💱 Rate</span>
              <span style={styles.detailValue}>
                1 {tokenIn.symbol} = {formatNumber(result.effectiveRate, 4)} {tokenOut.symbol}
              </span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>📉 Price Impact</span>
              <span style={styles.detailValue}>
                <span style={{
                  ...styles.impactBadge,
                  background: `${impact.color}20`,
                  color: impact.color,
                }}>
                  {result.priceImpactFormatted}% {impact.label}
                </span>
              </span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>💰 LP Fee</span>
              <span style={styles.detailValue}>
                {result.feeAmountFormatted} {tokenIn.symbol}
                <span style={{ fontSize: 11, color: '#6b7280', marginLeft: 4 }}>
                  (${formatNumber(result.feeUSD)})
                </span>
              </span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>🔒 Min. Received</span>
              <span style={styles.detailValue}>
                {formatNumber(minReceived, 6)} {tokenOut.symbol}
              </span>
            </div>
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>🎯 Execution Price</span>
              <span style={styles.detailValue}>
                ${formatNumber(result.pricePerToken, 4)} / {tokenOut.symbol}
              </span>
            </div>
          </div>

          {/* Pool Info */}
          <div style={styles.poolInfo}>
            <div style={styles.poolCard}>
              <div style={styles.poolLabel}>{tokenIn.symbol} Reserve</div>
              <div style={styles.poolValue}>{formatNumber(tokenIn.reserve, 0)}</div>
            </div>
            <div style={styles.poolCard}>
              <div style={styles.poolLabel}>{tokenOut.symbol} Reserve</div>
              <div style={styles.poolValue}>{formatNumber(tokenOut.reserve, 0)}</div>
            </div>
            <div style={styles.poolCard}>
              <div style={styles.poolLabel}>Pool k Value</div>
              <div style={styles.poolValue}>{formatNumber(tokenIn.reserve * tokenOut.reserve, 0)}</div>
            </div>
            <div style={styles.poolCard}>
              <div style={styles.poolLabel}>Price Chart</div>
              <MiniSparkline data={priceData} color={impact.color} />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: '#4b5563' }}>
        DEX Swap Calculator • Uniswap V2 AMM Simulation<br />
        For educational purposes only • Not financial advice
      </div>
    </div>
  );
}
