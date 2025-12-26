'use client';

import { createContext, useContext, useState } from 'react';

const FilterContext = createContext();

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};

export const FilterProvider = ({ children }) => {
  const [filters, setFilters] = useState({
    timeFilter: '24h',
    categoryFilter: 'trending',
    rankBy: 'trending_1h',
    sortOrder: 'desc',
    watchlistOnly: false
  });

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const toggleWatchlist = () => {
    setFilters(prev => ({ ...prev, watchlistOnly: !prev.watchlistOnly }));
  };

  return (
    <FilterContext.Provider value={{ filters, updateFilters, toggleWatchlist }}>
      {children}
    </FilterContext.Provider>
  );
};
