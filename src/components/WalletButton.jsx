/**
 * WalletButton — MetaMask connection widget.
 *
 * Shows:
 *  - "Connect Wallet" when disconnected
 *  - Network badge + truncated address + ETH balance when connected
 */
import React from 'react';

const NETWORK_COLORS = {
  Ethereum:  '#627eea',
  Goerli:    '#3099f2',
  Sepolia:   '#5f4bb6',
  Polygon:   '#8247e5',
  Optimism:  '#ff0420',
  Arbitrum:  '#28a0f0',
  Base:      '#0052ff',
  BSC:       '#f0b90b',
};

export default function WalletButton({
  account, shortAddress, chainName, isSupported,
  balance, isConnecting, error, hasMetaMask,
  connect, disconnect,
}) {
  const [hovered, setHovered] = React.useState(false);

  // ── Not installed ────────────────────────────────────────────────
  if (!hasMetaMask) {
    return (
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noopener noreferrer"
        style={styles.btn}
      >
        🦊 Install MetaMask
      </a>
    );
  }

  // ── Disconnected ────────────────────────────────────────────────
  if (!account) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <button
          style={{ ...styles.btn, ...(isConnecting ? { opacity: 0.6, cursor: 'wait' } : {}) }}
          onClick={connect}
          disabled={isConnecting}
        >
          {isConnecting ? 'Connecting…' : '🦊 Connect Wallet'}
        </button>
        {error && <span style={styles.error}>{error}</span>}
      </div>
    );
  }

  // ── Connected ───────────────────────────────────────────────────
  const netColor = NETWORK_COLORS[chainName] || '#6b7280';

  return (
    <div
      style={{
        ...styles.connected,
        borderColor: hovered ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.08)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={hovered ? disconnect : undefined}
      title={hovered ? 'Click to disconnect' : account}
    >
      {/* Network badge */}
      <span style={{ ...styles.badge, background: netColor }}>
        {chainName}
      </span>

      {/* Address or disconnect hint */}
      <span style={styles.address}>
        {hovered ? 'Disconnect' : shortAddress}
      </span>

      {/* Balance */}
      {!hovered && (
        <span style={styles.balance}>{balance} ETH</span>
      )}

      {/* Warning if wrong network */}
      {!isSupported && (
        <span style={styles.warn} title="Switch to a supported network">⚠️</span>
      )}
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────
const styles = {
  btn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 10,
    background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
    color: '#fff',
    border: 'none',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: "'Inter', sans-serif",
    textDecoration: 'none',
    transition: 'opacity 0.2s',
    whiteSpace: 'nowrap',
  },
  connected: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '6px 12px',
    borderRadius: 12,
    background: 'rgba(30,30,45,0.9)',
    border: '1px solid rgba(255,255,255,0.08)',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
    userSelect: 'none',
  },
  badge: {
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 10,
    fontWeight: 700,
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  address: {
    fontSize: 13,
    fontWeight: 600,
    color: '#e5e7eb',
    fontFamily: "'Inter', monospace",
  },
  balance: {
    fontSize: 11,
    color: '#9ca3af',
  },
  error: {
    fontSize: 11,
    color: '#ef4444',
    maxWidth: 200,
    textAlign: 'right',
  },
  warn: {
    fontSize: 14,
    marginLeft: 4,
  },
};
