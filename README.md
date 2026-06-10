# DEX Swap Calculator

A decentralized exchange swap calculator that simulates Uniswap V2's Automated Market Maker (AMM) using the constant product formula (x × y = k).

![DEX Swap Calculator](https://via.placeholder.com/1200x675/1a1a2e/a78bfa?text=DEX+Swap+Calculator)

## Features

- 🔄 **Real-time Swap Calculation** — Instantly calculates output amounts using the constant product AMM formula
- 📊 **Price Impact Analysis** — Visual indicators for swap price impact (Low/Medium/High/Very High)
- 💰 **Fee Breakdown** — Choose between fee tiers (0.01%, 0.05%, 0.3%, 1%) and see exact fee amounts
- 🔀 **Multi-hop Routing** — Route swaps through intermediate tokens for potentially better rates
- 🎯 **Slippage Tolerance** — Configure acceptable slippage (0.1%, 0.5%, 1.0%)
- 📈 **Pool Analytics** — View pool reserves, k-value, and mini price charts
- 🌙 **Dark Theme** — Beautiful dark UI with purple/blue gradient aesthetic

## Supported Tokens

| Token | Symbol | Type |
|-------|--------|------|
| Ethereum | ETH | L1 |
| USD Coin | USDC | Stablecoin |
| Wrapped Bitcoin | WBTC | BTC Wrapper |
| Dai | DAI | Stablecoin |
| Uniswap | UNI | Governance |
| Chainlink | LINK | Oracle |
| Aave | AAVE | DeFi |
| Polygon | MATIC | L2 |

## AMM Formula

The calculator uses Uniswap V2's constant product formula:

```
x * y = k

Where:
- x = reserve of token A
- y = reserve of token B
- k = constant (doesn't change during swaps)

Swap formula:
amountOut = (reserveOut * amountInWithFee) / (reserveIn + amountInWithFee)

Where:
- amountInWithFee = amountIn * (1 - feeTier)
```

## Price Impact

Price impact measures how much a swap moves the market price:

- **Low** (< 0.1%) — Minimal impact, ideal for large pools
- **Medium** (0.1% - 1%) — Noticeable but acceptable
- **High** (1% - 5%) — Significant price movement
- **Very High** (> 5%) — Consider breaking into smaller swaps

## Tech Stack

- **React 18** — UI framework
- **Vite** — Build tool & dev server
- **CSS-in-JS** — Inline styles for zero-dependency styling
- **Custom AMM Engine** — Pure JavaScript implementation of Uniswap V2 math

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## How It Works

1. **Select tokens** — Choose input and output tokens from the dropdown
2. **Enter amount** — Type the amount you want to swap
3. **Configure settings** — Adjust fee tier and slippage tolerance
4. **View results** — See output amount, price impact, fees, and pool analytics
5. **Optional: Multi-hop** — Enable routing through an intermediate token

## Project Structure

```
src/
├── main.jsx          # Entry point
├── App.jsx           # Main UI component
├── amm.js            # AMM calculation engine
└── index.css         # Global styles
```

## License

MIT License

---

Built as a portfolio project demonstrating DeFi concepts and AMM mathematics.
