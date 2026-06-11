/**
 * useWallet — MetaMask wallet connection hook
 *
 * Provides:
 *  - account (address or null)
 *  - chainId / chainName
 *  - balance (ETH)
 *  - connect / disconnect
 *  - isConnecting / error
 *
 * Uses ethers v6 BrowserProvider (EIP-1193).
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserProvider, formatEther } from 'ethers';

const CHAIN_NAMES = {
  1:        'Ethereum',
  5:        'Goerli',
  11155111: 'Sepolia',
  137:      'Polygon',
  10:       'Optimism',
  42161:    'Arbitrum',
  8453:     'Base',
  56:       'BSC',
};

export default function useWallet() {
  const [account, setAccount]       = useState(null);
  const [chainId, setChainId]       = useState(null);
  const [balance, setBalance]       = useState('0');
  const [isConnecting, setConnecting] = useState(false);
  const [error, setError]           = useState(null);
  const providerRef                 = useRef(null);

  // ── helpers ──────────────────────────────────────────────────────
  const hasMetaMask = typeof window !== 'undefined' && !!window.ethereum;

  const chainName = chainId ? (CHAIN_NAMES[chainId] || `Chain #${chainId}`) : null;
  const isSupported = chainId ? !!CHAIN_NAMES[chainId] : true;

  const shortAddress = account
    ? `${account.slice(0, 6)}…${account.slice(-4)}`
    : null;

  // ── fetch balance ────────────────────────────────────────────────
  const refreshBalance = useCallback(async (addr, provider) => {
    try {
      const bal = await provider.getBalance(addr);
      setBalance(parseFloat(formatEther(bal)).toFixed(4));
    } catch { /* ignore */ }
  }, []);

  // ── connect ──────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    if (!hasMetaMask) {
      setError('MetaMask not detected — please install the extension.');
      return;
    }
    setConnecting(true);
    setError(null);
    try {
      const provider = new BrowserProvider(window.ethereum);
      providerRef.current = provider;

      const accounts = await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const addr = accounts[0] || (await signer.getAddress());

      setAccount(addr);

      const network = await provider.getNetwork();
      setChainId(Number(network.chainId));

      await refreshBalance(addr, provider);
    } catch (err) {
      setError(err.message || 'Connection failed');
    } finally {
      setConnecting(false);
    }
  }, [hasMetaMask, refreshBalance]);

  // ── disconnect ───────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setBalance('0');
    setError(null);
    providerRef.current = null;
  }, []);

  // ── auto-reconnect on mount if already authorised ────────────────
  useEffect(() => {
    if (!hasMetaMask) return;
    let cancelled = false;

    (async () => {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (cancelled || !accounts.length) return;

        const provider = new BrowserProvider(window.ethereum);
        providerRef.current = provider;
        const addr = accounts[0];
        setAccount(addr);

        const network = await provider.getNetwork();
        setChainId(Number(network.chainId));
        await refreshBalance(addr, provider);
      } catch { /* silent */ }
    })();

    return () => { cancelled = true; };
  }, [hasMetaMask, refreshBalance]);

  // ── listen for account / chain changes ───────────────────────────
  useEffect(() => {
    if (!hasMetaMask) return;

    const handleAccountsChanged = async (accounts) => {
      if (accounts.length === 0) {
        disconnect();
        return;
      }
      const addr = accounts[0];
      setAccount(addr);
      if (providerRef.current) {
        await refreshBalance(addr, providerRef.current);
      }
    };

    const handleChainChanged = async (hexChainId) => {
      const id = parseInt(hexChainId, 16);
      setChainId(id);
      if (account && providerRef.current) {
        await refreshBalance(account, providerRef.current);
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [hasMetaMask, account, disconnect, refreshBalance]);

  return {
    account,
    shortAddress,
    chainId,
    chainName,
    isSupported,
    balance,
    isConnecting,
    error,
    hasMetaMask,
    connect,
    disconnect,
    provider: providerRef.current,
  };
}
