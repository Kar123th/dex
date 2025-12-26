"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Create or fetch user when wallet connects
  useEffect(() => {
    async function initializeUser() {
      if (!isConnected || !address) {
        setUser(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Create or update user in database
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address }),
        });

        if (!response.ok) {
          throw new Error('Failed to initialize user');
        }

        const data = await response.json();
        setUser(data.user);
      } catch (err) {
        console.error('User initialization error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializeUser();
  }, [address, isConnected]);

  // Refresh user data
  const refreshUser = async () => {
    if (!address) return;

    try {

      const response = await fetch(`/api/users?address=${address}`);
      if (response.ok) {
        const data = await response.json();


        setUser(data.user);
      }
    } catch (err) {
      console.error('User refresh error:', err);
    }
  };

  // Watchlist operations
  const addToWatchlist = async (item) => {
    if (!address) return;

    try {
      const response = await fetch('/api/users/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, item }),
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Add to watchlist error:', err);
      return false;
    }
  };

  const removeFromWatchlist = async (pairAddress) => {
    if (!address) return;

    try {
      const response = await fetch(`/api/users/watchlist?address=${address}&pairAddress=${pairAddress}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Remove from watchlist error:', err);
      return false;
    }
  };

  const isInWatchlist = (pairAddress) => {
    if (!user || !user.watchlist) return false;
    return user.watchlist.some(item => item.pairAddress === pairAddress);
  };

  // Alert operations
  const createAlert = async (alert) => {
    if (!address) return;

    try {
      const response = await fetch('/api/users/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, alert }),
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Create alert error:', err);
      return false;
    }
  };

  const updateAlert = async (alertId, updates) => {
    if (!address) return;

    try {
      const response = await fetch('/api/users/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, alertId, updates }),
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Update alert error:', err);
      return false;
    }
  };

  const deleteAlert = async (alertId) => {
    if (!address) return;

    try {
      const response = await fetch(`/api/users/alerts?address=${address}&alertId=${alertId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Delete alert error:', err);
      return false;
    }
  };

  // Portfolio operations
  const addToPortfolio = async (item) => {
    if (!address) return;

    try {
      const response = await fetch('/api/users/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, item }),
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Add to portfolio error:', err);
      return false;
    }
  };

  const updatePortfolio = async (tokenAddress, updates) => {
    if (!address) return;

    try {
      const response = await fetch('/api/users/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, tokenAddress, updates }),
      });

      if (response.ok) {
        await refreshUser();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Update portfolio error:', err);
      return false;
    }
  };

  const value = {
    user,
    loading,
    error,
    refreshUser,
    // Watchlist
    watchlist: user?.watchlist || [],
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    // Watchlist Lists
    watchlistLists: user?.watchlistLists || [],
    createWatchlistList: async (listName) => {

      if (!address) return false;
      try {
        const response = await fetch('/api/users/watchlist-lists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address, listName }),
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          return data.list;
        }
        return false;
      } catch (err) {
        console.error('Create watchlist list error:', err);
        return false;
      }
    },
    deleteWatchlistList: async (listId) => {
      if (!address) return false;
      try {
        const response = await fetch('/api/users/watchlist-lists', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address, listId }),
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          return true;
        }
        return false;
      } catch (err) {
        console.error('Delete watchlist list error:', err);
        return false;
      }
    },
    renameWatchlistList: async (listId, newName) => {
      if (!address) return false;
      try {
        const response = await fetch('/api/users/watchlist-lists', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address, listId, newName }),
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          return true;
        }
        return false;
      } catch (err) {
        console.error('Rename watchlist list error:', err);
        return false;
      }
    },
    addPairToList: async (listId, pairData) => {
      if (!address) return false;
      try {
        const response = await fetch('/api/users/watchlist-lists/pairs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address, listId, pairData }),
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          return true;
        }
        return false;
      } catch (err) {
        console.error('Add pair to list error:', err);
        return false;
      }
    },
    removePairFromList: async (listId, pairAddress) => {
      if (!address) return false;
      try {
        const response = await fetch('/api/users/watchlist-lists/pairs', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address, listId, pairAddress }),
        });
        if (response.ok) {
          await refreshUser();
          return true;
        }
        return false;
      } catch (err) {
        console.error('Remove pair from list error:', err);
        return false;
      }
    },
    isPairInList: (listId, pairAddress) => {
      const list = user?.watchlistLists?.find(l => l.id === listId);
      return list?.pairs?.some(p => p.pairAddress === pairAddress) || false;
    },
    // Alerts
    alerts: user?.alerts || [],
    createAlert,
    updateAlert,
    deleteAlert,
    // Portfolio
    portfolio: user?.portfolio || [],
    addToPortfolio,
    updatePortfolio,
    // Preferences
    preferences: user?.preferences || {},
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};
