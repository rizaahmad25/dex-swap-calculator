/**
 * usePrices — Fetch live token prices from CoinGecko (free, no API key).
 *
 * Returns { prices, loading, error, lastUpdated, refresh }.
 *
 * - Polls every 60 seconds.
 * - Maps our token symbols to CoinGecko IDs.
 * - Returns { ETH: 3850.12, USDC: 1.00, … }.
 * - Falls back silently to cached values on error.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { COINGECKO_IDS } from '../amm';

const POLL_INTERVAL = 60_000; // 60 s
const CG_BASE       = 'https://api.coingecko.com/api/v3';

export default function usePrices() {
  const [prices, setPrices]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const timerRef                  = useRef(null);
  const mountedRef                = useRef(true);

  const fetchPrices = useCallback(async () => {
    try {
      const ids = Object.values(COINGECKO_IDS).join(',');
      const url = `${CG_BASE}/simple/price?ids=${ids}&vs_currencies=usd`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
      const data = await res.json();

      // Reverse-map: coingeckoId → symbol
      const idToSymbol = {};
      Object.entries(COINGECKO_IDS).forEach(([sym, id]) => { idToSymbol[id] = sym; });

      const mapped = {};
      Object.entries(data).forEach(([cgId, obj]) => {
        const sym = idToSymbol[cgId];
        if (sym && obj.usd) mapped[sym] = obj.usd;
      });

      if (mountedRef.current) {
        setPrices(mapped);
        setLastUpdated(new Date());
        setError(null);
        setLoading(false);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message);
        setLoading(false);
      }
    }
  }, []);

  // Initial + poll
  useEffect(() => {
    mountedRef.current = true;
    fetchPrices();
    timerRef.current = setInterval(fetchPrices, POLL_INTERVAL);
    return () => {
      mountedRef.current = false;
      clearInterval(timerRef.current);
    };
  }, [fetchPrices]);

  return { prices, loading, error, lastUpdated, refresh: fetchPrices };
}
