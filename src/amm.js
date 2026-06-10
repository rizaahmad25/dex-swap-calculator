/**
 * AMM (Automated Market Maker) Calculation Engine
 * Implements Uniswap V2 constant product formula: x * y = k
 */

// Token data with simulated pool reserves
const TOKENS = {
  ETH: { symbol: 'ETH', name: 'Ethereum', price: 3850, reserve: 1000, icon: '⟠' },
  USDC: { symbol: 'USDC', name: 'USD Coin', price: 1, reserve: 3850000, icon: '💵' },
  WBTC: { symbol: 'WBTC', name: 'Wrapped Bitcoin', price: 98500, reserve: 39, icon: '₿' },
  DAI: { symbol: 'DAI', name: 'Dai Stablecoin', price: 1, reserve: 3850000, icon: '◈' },
  UNI: { symbol: 'UNI', name: 'Uniswap', price: 12.5, reserve: 308000, icon: '🦄' },
  LINK: { symbol: 'LINK', name: 'Chainlink', price: 18.2, reserve: 211538, icon: '⬡' },
  AAVE: { symbol: 'AAVE', name: 'Aave', price: 320, reserve: 12031, icon: '👻' },
  MATIC: { symbol: 'MATIC', name: 'Polygon', price: 0.85, reserve: 4529412, icon: '🟣' },
};

// Fee tiers (like Uniswap V3)
const FEE_TIERS = [
  { label: '0.01%', value: 0.0001, description: 'Stable pairs' },
  { label: '0.05%', value: 0.0005, description: 'Stable pairs' },
  { label: '0.3%', value: 0.003, description: 'Most pairs' },
  { label: '1%', value: 0.01, description: 'Exotic pairs' },
];

/**
 * Calculate swap output using constant product formula
 * x * y = k => (x + dx) * (y - dy) = k
 * dy = y * dx / (x + dx) after fee
 */
export function calculateSwap(tokenIn, tokenOut, amountIn, feeTier = 0.003) {
  const tokenInData = TOKENS[tokenIn];
  const tokenOutData = TOKENS[tokenOut];

  if (!tokenInData || !tokenOutData) return null;
  if (amountIn <= 0) return null;

  // Get pool reserves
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

  // Output value in USD
  const outputUSD = amountOut * tokenOutData.price;
  const inputUSD = amountIn * tokenInData.price;

  // Effective rate
  const effectiveRate = amountOut / amountIn;

  // Minimum received (with slippage)
  const minimumReceived = amountOut * 0.995; // 0.5% default slippage

  // Price per token
  const pricePerToken = inputUSD / amountOut;

  return {
    amountOut: amountOut,
    amountOutFormatted: formatNumber(amountOut, 6),
    priceImpact: priceImpact,
    priceImpactFormatted: priceImpact.toFixed(4),
    feeAmount: feeAmount,
    feeAmountFormatted: formatNumber(feeAmount, 6),
    feeUSD: feeUSD,
    inputUSD: inputUSD,
    outputUSD: outputUSD,
    effectiveRate: effectiveRate,
    effectiveRateFormatted: formatNumber(effectiveRate, 6),
    minimumReceived: minimumReceived,
    minimumReceivedFormatted: formatNumber(minimumReceived, 6),
    newReserveIn: newReserveIn,
    newReserveOut: newReserveOut,
    pricePerToken: pricePerToken,
    executionPrice: executionPrice,
    midPrice: midPrice,
    route: `${tokenIn} → ${tokenOut}`,
    feeTier: feeTier,
  };
}

/**
 * Calculate multi-hop swap through intermediate token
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

/**
 * Format number with appropriate decimals
 */
export function formatNumber(num, decimals = 2) {
  if (num === undefined || num === null || isNaN(num)) return '0';
  if (num < 0.000001) return num.toFixed(10);
  if (num < 1) return num.toFixed(6);
  if (num < 1000) return num.toFixed(decimals);
  return num.toLocaleString('en-US', { maximumFractionDigits: decimals });
}

/**
 * Get price impact warning level
 */
export function getPriceImpactLevel(priceImpact) {
  if (priceImpact < 0.1) return { level: 'low', color: '#22c55e', label: 'Low' };
  if (priceImpact < 1) return { level: 'medium', color: '#eab308', label: 'Medium' };
  if (priceImpact < 5) return { level: 'high', color: '#f97316', label: 'High' };
  return { level: 'very-high', color: '#ef4444', label: 'Very High' };
}

/**
 * Get all available tokens
 */
export function getTokens() {
  return Object.values(TOKENS);
}

/**
 * Get fee tiers
 */
export function getFeeTiers() {
  return FEE_TIERS;
}

/**
 * Simulate price chart data (for mini sparkline)
 */
export function simulatePriceData(tokenIn, tokenOut, points = 20) {
  const basePrice = TOKENS[tokenOut].price / TOKENS[tokenIn].price;
  const data = [];
  for (let i = 0; i < points; i++) {
    const noise = (Math.random() - 0.5) * basePrice * 0.02;
    data.push(basePrice + noise);
  }
  return data;
}
