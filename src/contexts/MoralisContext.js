'use client';

import { createContext, useContext, useEffect } from 'react';
import { initMoralis } from '@/lib/moralis';

const MoralisContext = createContext({});

export function MoralisProvider({ children }) {
  useEffect(() => {
    initMoralis().catch(console.error);
  }, []);

  return children;
}

export const useMoralis = () => useContext(MoralisContext);