# 🔄 DEX Swap Calculator

A decentralized exchange swap calculator that simulates Uniswap V2's Automated Market Maker (AMM) using the constant product formula (x × y = k). Features **MetaMask wallet integration** and **real-time prices** from CoinGecko.

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/ethers.js-6-2B6CB0?style=flat-square&logo=ethereum" alt="ethers.js" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License" />
</p>

## 🌐 Live Demo

**🔗 [View Live →](https://rizaahmad25.github.io/dex-swap-calculator/)**

## ✨ Features

### Core AMM Engine
- 🔄 **Real-time Swap Calculation** — Constant product formula: `amountOut = (reserveOut × dx) / (reserveIn + dx)`
- 📊 **Price Impact Analysis** — Color-coded indicators: Low / Medium / High / Very High
- 💰 **Fee Tier Selection** — 0.01%, 0.05%, 0.3%, 1% (like Uniswap V3)
- 🔀 **Multi-hop Routing** — Route through intermediate tokens for optimal rates
- 🎯 **Slippage Tolerance** — Configurable 0.1%, 0.5%, 1.0%

### Wallet Integration
- 🦊 **MetaMask Connection** — One-click connect via EIP-1193 (ethers.js v6)
- 🔗 **Multi-chain Detection** — Auto-detects Ethereum, Polygon, Arbitrum, Optimism, Base, BSC
- 💳 **Balance Display** — Shows ETH balance on the connected account
- 🔄 **Auto-reconnect** — Remembers session if wallet was previously connected

### Live Data
- 📡 **CoinGecko Prices** — Free API (no key required), refreshed every 60 seconds
- 🟢 **Live Status Indicator** — Shows connection status and last update time
- 🔁 **Pool Reserve Recalculation** — Reserves adjust dynamically to maintain TVL when prices change
- 📉 **Fallback Mode** — Gracefully uses hardcoded prices when CoinGecko is unavailable

### UI / UX
- 🌙 **Dark Theme** — Purple/blue gradient with glassmorphism cards
- ✨ **Animated Background** — Floating gradient orbs
- 🎨 **Responsive** — Mobile-friendly layout
- 📈 **Mini Sparkline Charts** — SVG price visualization
- 🎭 **Smooth Animations** — Card transitions, hover effects, spinners

## 🏗️ Architecture

```
src/
├── main.jsx                    # Entry point
├── App.jsx                     # Main UI (~600 lines, zero-dependency styling)
├── index.css                   # Global styles, animations, background effects
├── amm.js                      # AMM calculation engine
│   ├── calculateSwap()         # Single-hop constant product swap
│   ├── calculateMultiHopSwap() # Multi-hop routing
│   ├── updatePrices()          # Live price injection from CoinGecko
│   ├── formatNumber()          # Smart number formatting
│   └── getPriceImpactLevel()   # Impact severity classification
├── hooks/
│   ├── useWallet.js            # MetaMask connection (ethers v6 BrowserProvider)
│   └── usePrices.js            # CoinGecko polling (60s interval)
└── components/
    └── WalletButton.jsx        # Wallet widget (connect / address / network)
```

## 🧮 AMM Formula

The calculator uses Uniswap V2's **constant product** formula:

```
x × y = k

Where:
  x = reserve of token A
  y = reserve of token B
  k = constant (unchanged during swaps)

Swap output:
  amountOut = (reserveOut × amountInWithFee) / (reserveIn + amountInWithFee)

Where:
  amountInWithFee = amountIn × (1 - feeTier)
```

### Price Impact

| Impact | Range | Meaning |
|--------|-------|---------|
| 🟢 Low | < 0.1% | Minimal, ideal for large pools |
| 🟡 Medium | 0.1% – 1% | Noticeable but acceptable |
| 🟠 High | 1% – 5% | Significant price movement |
| 🔴 Very High | > 5% | Consider splitting into smaller swaps |

## 🪙 Supported Tokens

| Token | Symbol | CoinGecko ID | Icon |
|-------|--------|-------------|------|
| Ethereum | ETH | `ethereum` | ⟠ |
| USD Coin | USDC | `usd-coin` | 💵 |
| Wrapped Bitcoin | WBTC | `wrapped-bitcoin` | ₿ |
| Dai | DAI | `dai` | ◈ |
| Uniswap | UNI | `uniswap` | 🦄 |
| Chainlink | LINK | `chainlink` | ⬡ |
| Aave | AAVE | `aave` | 👻 |
| Polygon | MATIC | `matic-network` | 🟣 |

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9 (or yarn / pnpm)
- **MetaMask** browser extension (optional, for wallet features)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/dex-swap-calculator.git
cd dex-swap-calculator

# Install dependencies
npm install

# Start development server
npm run dev
```

The app runs at **http://localhost:3000**.

### Build for Production

```bash
npm run build       # Output in dist/
npm run preview     # Preview the production build locally
```

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **UI** | React 18 | Component framework |
| **Build** | Vite 5 | Dev server + bundler |
| **Styling** | CSS-in-JS | Zero-dependency inline styles |
| **Wallet** | ethers.js v6 | MetaMask / EIP-1193 integration |
| **Prices** | CoinGecko API | Free real-time token prices |
| **AMM Math** | Custom JS | Uniswap V2 constant product engine |

## 📡 API Integration

### CoinGecko (Free, No API Key)

```
GET https://api.coingecko.com/api/v3/simple/price
  ?ids=ethereum,usd-coin,wrapped-bitcoin,dai,uniswap,chainlink,aave,matic-network
  &vs_currencies=usd
```

- Polled every **60 seconds**
- Rate limited to ~10-30 requests/minute on the free tier
- Falls back to hardcoded prices on failure

### MetaMask (EIP-1193)

The wallet hook uses `BrowserProvider` from ethers.js v6:
- `eth_requestAccounts` — Request connection
- `eth_accounts` — Check existing session
- `accountsChanged` / `chainChanged` — Live event listeners

## 💡 How It Works

1. **Connect Wallet** (optional) — Click "Connect Wallet" to link MetaMask
2. **Select Tokens** — Choose input and output from the dropdown
3. **Enter Amount** — Type the amount to swap
4. **Configure** — Adjust fee tier and slippage tolerance
5. **Review** — Check output amount, price impact, fees, and pool stats
6. **Multi-hop** (optional) — Enable routing through an intermediate token

When live prices are active, pool reserves adjust automatically to maintain the same total value locked (TVL), so the AMM math stays consistent with real market conditions.

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built as a portfolio project demonstrating DeFi concepts, AMM mathematics, and Web3 wallet integration.<br/>
  <strong>For educational purposes only — not financial advice.</strong>
</p>
