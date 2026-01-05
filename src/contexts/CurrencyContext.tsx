'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const currencyCodes = ['USD', 'SAR', 'IQD', 'SYP', 'EGP'] as const;

export type CurrencyCode = (typeof currencyCodes)[number];

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined
);

const isCurrencyCode = (value: string): value is CurrencyCode =>
  currencyCodes.includes(value as CurrencyCode);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  useEffect(() => {
    const stored = window.localStorage.getItem('hms-currency');
    if (stored && isCurrencyCode(stored)) {
      setCurrency(stored);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-currency', currency);
    window.localStorage.setItem('hms-currency', currency);
  }, [currency]);

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
    }),
    [currency]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
