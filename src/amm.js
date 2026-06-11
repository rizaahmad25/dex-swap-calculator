/**
 * AMM (Automated Market Maker) Calculation Engine
 * Implements Uniswap V2 constant product formula: x * y = k
 *
 * Supports both hardcoded fallback prices and live CoinGecko prices.
 * When live prices are available, pool reserves are recalculated to
 * maintain realistic ratios.
 */

// ─── CoinGecko ID mapping ───────────────────────────────────────────
export const COINGECKO_IDS = {
  ETH:   'ethereum',
  USDC:  'usd-coin',
  WBTC:  'wrapped-bitcoin',
  DAI:   'dai',
  UNI:   'uniswap',
  LINK:  'chainlink',
  AAVE:  'aave',
  MATIC: 'matic-network',
};

// ─── Token defaults (fallback prices) ───────────────────────────────
const DEFAULT_TOKENS = {
  ETH:   { symbol: 'ETH',   name: 'Ethereum',          price: 3850,   reserve: 1000,    icon: '⟠', decimals: 18 },
  USDC:  { symbol: 'USDC',  name: 'USD Coin',           price: 1,      reserve: 3850000, icon: '💵', decimals: 6  },
  WBTC:  { symbol: 'WBTC',  name: 'Wrapped Bitcoin',    price: 98500,  reserve: 39,      icon: '₿',  decimals: 8  },
  DAI:   { symbol: 'DAI',   name: 'Dai Stablecoin',     price: 1,      reserve: 3850000, icon: '◈',  decimals: 18 },
  UNI:   { symbol: 'UNI',   name: 'Uniswap',            price: 12.5,   reserve: 308000,  icon: '🦄', decimals: 18 },
  LINK:  { symbol: 'LINK',  name: 'Chainlink',          price: 18.2,   reserve: 211538,  icon: '⬡',  decimals: 18 },
  AAVE:  { symbol: 'AAVE',  name: 'Aave',               price: 320,    reserve: 12031,   icon: '👻', decimals: 18 },
  MATIC: { symbol: 'MATIC', name: 'Polygon',            price: 0.85,   reserve: 4529412, icon: '🟣', decimals: 18 },
};

// ─── Internal mutable token state ───────────────────────────────────
let TOKENS = JSON.parse(JSON.stringify(DEFAULT_TOKENS));

// Track whether we've received live prices at least once
let _livePricesLoaded = false;
export const livePricesLoaded = () => _livePricesLoaded;

// ─── Fee tiers (like Uniswap V3) ────────────────────────────────────
const FEE_TIERS = [
  { label: '0.01%', value: 0.0001, description: 'Stable pairs' },
  { label: '0.05%', value: 0.0005, description: 'Stable pairs' },
  { label: '0.3%',  value: 0.003,  description: 'Most pairs' },
  { label: '1%',    value: 0.01,   description: 'Exotic pairs' },
];

// ─── Update prices from CoinGecko ───────────────────────────────────
/**
 * Accepts an object { ETH: 3850, USDC: 1, ... } and updates internal
 * token prices + recalculates reserves so that total pool USD value
 * remains roughly constant (prevents k from drifting unrealistically).
 */
export function updatePrices(livePrices) {
  if (!livePrices || typeof livePrices !== 'object') return;

  Object.entries(livePrices).forEach(([symbol, price]) => {
    const token = TOKENS[symbol];
    if (!token || !price || price <= 0) return;

    const oldPrice = token.price;
    const oldReserve = token.reserve;

    // Update price
    token.price = price;

    // Recalculate reserve so that reserve * price ≈ old USD value
    // This keeps pool TVL constant while prices move
    const oldTVL = oldPrice * oldReserve;
    token.reserve = oldTVL / price;
  });

  _livePricesLoaded = true;
}

/**
 * Reset prices to defaults (useful for demo / offline mode)
 */
export function resetPrices() {
  TOKENS = JSON.parse(JSON.stringify(DEFAULT_TOKENS));
  _livePricesLoaded = false;
}

// ─── Core AMM Calculation ───────────────────────────────────────────
/**
 * Calculate swap output using constant product formula
 * x * y = k => (x + dx) * (y - dy) = k
 * dy = y * dx / (x + dx) after fee
 */
export function calculateSwap(tokenIn, tokenOut, amountIn, feeTier = 0.003) {
  const tokenInData = TOKENS[tokenIn];
  const tokenOutData = TOKENS[tokenOut];

  if (!tokenInData || !tokenOutData) return null;
  if (amountIn <= 0 || !isFinite(amountIn)) return null;

  const reserveIn = tokenInData.reserve;
  const reserveOut = tokenOutData.reserve;

  // Apply fee
  const amountInWithFee = amountIn * (1 - feeTier);

  // Constant product formula
  const amountOut = (reserveOut * amountInWithFee) / (reserveIn + amountInWithFee);

  // Price impact = (midPrice - executionPrice) / midPrice
  const midPrice = reserveOut / reserveIn;
  const executionPrice = amountOut / amountIn;
  const priceImpact = ((midPrice - executionPrice) / midPrice) * 100;

  // New reserves after swap
  const newReserveIn = reserveIn + amountIn;
  const newReserveOut = reserveOut - amountOut;

  // Fee amount
  const feeAmount = amountIn * feeTier;
  const feeUSD = feeAmount * tokenInData.price;

  // USD values
  const outputUSD = amountOut * tokenOutData.price;
  const inputUSD = amountIn * tokenInData.price;

  // Effective rate
  const effectiveRate = amountOut / amountIn;

  // Minimum received (with default 0.5% slippage)
  const minimumReceived = amountOut * 0.995;

  // Price per token
  const pricePerToken = inputUSD / amountOut;

  return {
    amountOut,
    amountOutFormatted: formatNumber(amountOut, 6),
    priceImpact,
    priceImpactFormatted: priceImpact.toFixed(4),
    feeAmount,
    feeAmountFormatted: formatNumber(feeAmount, 6),
    feeUSD,
    inputUSD,
    outputUSD,
    effectiveRate,
    effectiveRateFormatted: formatNumber(effectiveRate, 6),
    minimumReceived,
    minimumReceivedFormatted: formatNumber(minimumReceived, 6),
    newReserveIn,
    newReserveOut,
    pricePerToken,
    executionPrice,
    midPrice,
    route: `${tokenIn} → ${tokenOut}`,
    feeTier,
  };
}

// ─── Multi-hop swap ─────────────────────────────────────────────────
/**
 * Calculate multi-hop swap through an intermediate token.
 */
export function calculateMultiHopSwap(tokenIn, tokenOut, amountIn, intermediateToken, feeTier = 0.003) {
  const firstHop = calculateSwap(tokenIn, intermediateToken, amountIn, feeTier);
  if (!firstHop) return null;

  const secondHop = calculateSwap(intermediateToken, tokenOut, firstHop.amountOut, feeTier);
  if (!secondHop) return null;

  const totalFeeUSD = firstHop.feeUSD + secondHop.feeUSD;
  const totalPriceImpact = firstHop.priceImpact + secondHop.priceImpact;

  return {
    ...secondHop,
    amountOutFormatted: formatNumber(secondHop.amountOut, 6),
    priceImpactFormatted: totalPriceImpact.toFixed(4),
    priceImpact: totalPriceImpact,
    feeUSD: totalFeeUSD,
    route: `${tokenIn} → ${intermediateToken} → ${tokenOut}`,
    inputUSD: firstHop.inputUSD,
    outputUSD: secondHop.outputUSD,
    hop1: firstHop,
    hop2: secondHop,
  };
}

// ─── Utilities ──────────────────────────────────────────────────────
export function formatNumber(num, decimals = 2) {
  if (num === undefined || num === null || isNaN(num)) return '0';
  if (num < 0.000001) return num.toFixed(10);
  if (num < 1) return num.toFixed(6);
  if (num < 1000) return num.toFixed(decimals);
  return num.toLocaleString('en-US', { maximumFractionDigits: decimals });
}

export function getPriceImpactLevel(priceImpact) {
  if (priceImpact < 0.1) return { level: 'low', color: '#22c55e', label: 'Low' };
  if (priceImpact < 1)   return { level: 'medium', color: '#eab308', label: 'Medium' };
  if (priceImpact < 5)   return { level: 'high', color: '#f97316', label: 'High' };
  return { level: 'very-high', color: '#ef4444', label: 'Very High' };
}

export function getTokens() {
  return Object.values(TOKENS);
}

export function getFeeTiers() {
  return FEE_TIERS;
}

/**
 * Simulate price chart data (mini sparkline).
 * When live prices are available the noise is smaller (tighter spreads).
 */
export function simulatePriceData(tokenIn, tokenOut, points = 20) {
  const basePrice = TOKENS[tokenOut].price / TOKENS[tokenIn].price;
  const noiseMagnitude = _livePricesLoaded ? 0.005 : 0.02;
  const data = [];
  for (let i = 0; i < points; i++) {
    const noise = (Math.random() - 0.5) * basePrice * noiseMagnitude;
    data.push(basePrice + noise);
  }
  return data;
}
