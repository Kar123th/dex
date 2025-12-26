import { useState, useEffect, useCallback } from 'react'
import { dexScreenerService, transformDexScreenerPair } from '@/lib/services/dexscreenerService'

export function usePairs(selectedChain = 'solana') {
  const [allPairs, setAllPairs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadPairs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Loading timeout')), 5000) // 5 second timeout
      })
      
      const dataPromise = dexScreenerService.getTrendingTokens(selectedChain)
      
      // Race between data loading and timeout
      const response = await Promise.race([dataPromise, timeoutPromise])
      
      if (response?.pairs) {
        // Transform and filter pairs
        const transformedPairs = response.pairs
          .map((pair, index) => transformDexScreenerPair(pair, index))
          .filter(pair => pair !== null)
          .filter(pair => {
            // Filter out pairs with very low liquidity (likely fake/spam)
            return pair.liquidityUsd > 1000;
          })
          .slice(0, 500); // Keep 500 pairs for pagination

        setAllPairs(transformedPairs)
      } else {
        setAllPairs([])
      }
    } catch (err) {
      console.error('Error loading pairs:', err)
      setError(err.message || 'Failed to load pairs. Please try again.')
      
      // Fallback to empty state
      setAllPairs([])
    } finally {
      setLoading(false)
    }
  }, [selectedChain])

  useEffect(() => {
    loadPairs()
  }, [selectedChain, loadPairs])

  const refresh = () => {
    loadPairs()
  }

  return {
    allPairs,
    loading,
    error,
    totalPairs: allPairs.length,
    refresh
  }
}
