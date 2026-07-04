import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

export type Currency = "USD" | "RWF" | "EUR";
const KEY = "zedshop.currency.v1";
const RATES_KEY = "zedshop.rates.v1";
const RATES_TTL = 12 * 60 * 60 * 1000;

const FALLBACK: Record<Currency, number> = { USD: 1, EUR: 0.92, RWF: 1320 };

type RatesCache = { fetchedAt: number; rates: Record<Currency, number> };

async function fetchRates(): Promise<Record<Currency, number>> {
  try {
    const res = await fetch("https://api.exchangerate.host/latest?base=USD&symbols=RWF,EUR,USD");
    if (!res.ok) throw new Error("bad status");
    const j = await res.json();
    if (!j?.rates?.RWF || !j?.rates?.EUR) throw new Error("no rates");
    return { USD: 1, EUR: Number(j.rates.EUR), RWF: Number(j.rates.RWF) };
  } catch {
    return FALLBACK;
  }
}

const CurrencyCtx = createContext<{
  currency: Currency;
  setCurrency: (c: Currency) => void;
  rates: Record<Currency, number>;
  format: (usd: number) => string;
} | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [rates, setRates] = useState<Record<Currency, number>>(FALLBACK);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "USD" || saved === "RWF" || saved === "EUR") setCurrencyState(saved);

    const cachedRaw = localStorage.getItem(RATES_KEY);
    if (cachedRaw) {
      try {
        const c: RatesCache = JSON.parse(cachedRaw);
        if (Date.now() - c.fetchedAt < RATES_TTL && c.rates?.RWF) {
          setRates(c.rates);
          return;
        }
      } catch { /* ignore */ }
    }
    fetchRates().then((r) => {
      setRates(r);
      localStorage.setItem(RATES_KEY, JSON.stringify({ fetchedAt: Date.now(), rates: r } satisfies RatesCache));
    });
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem(KEY, c);
  }, []);

  const format = useCallback((usd: number) => {
    const value = usd * (rates[currency] ?? 1);
    if (currency === "RWF") {
      return `RWF ${Math.round(value).toLocaleString()}`;
    }
    const symbol = currency === "EUR" ? "€" : "$";
    return `${symbol}${value.toFixed(2)}`;
  }, [currency, rates]);

  return <CurrencyCtx.Provider value={{ currency, setCurrency, rates, format }}>{children}</CurrencyCtx.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyCtx);
  if (!ctx) {
    // Safe fallback if provider not mounted (SSR)
    return {
      currency: "USD" as Currency,
      setCurrency: () => {},
      rates: FALLBACK,
      format: (usd: number) => `$${usd.toFixed(2)}`,
    };
  }
  return ctx;
}
