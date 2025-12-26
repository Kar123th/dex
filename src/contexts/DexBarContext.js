"use client";
import { createContext, useState } from 'react';

export const DexBarContext = createContext({
  selectedDex: 'bluefin',
  setSelectedDex: () => {},
});

export function DexBarProvider({ children }) {
  const [selectedDex, setSelectedDex] = useState('bluefin');
  return (
    <DexBarContext.Provider value={{ selectedDex, setSelectedDex }}>
      {children}
    </DexBarContext.Provider>
  );
}
