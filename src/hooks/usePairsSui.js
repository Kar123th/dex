import { useState, useEffect } from 'react'

export function usePairsSui() {
  const [allPairs, setAllPairs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPairs = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch('/api/pairs')
        if (!res.ok) throw new Error('Failed to fetch Sui pairs')
        const data = await res.json()
        setAllPairs(data)
      } catch (err) {
        setError(err.message)
        setAllPairs([])
      } finally {
        setLoading(false)
      }
    }
    fetchPairs()
  }, [])

  return {
    allPairs,
    loading,
    error,
    totalPairs: allPairs.length,
    refresh: () => {
      setLoading(true)
      setError(null)
      fetch('/api/pairs')
        .then(res => res.json())
        .then(data => setAllPairs(data))
        .catch(err => setError(err.message))
        .finally(() => setLoading(false))
    }
  }
}
