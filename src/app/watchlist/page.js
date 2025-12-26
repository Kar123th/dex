'use client'

import { useEffect, useRef } from 'react'
import { useFilters } from '@/contexts/FilterContext'
import { useSidebar } from '@/contexts/SidebarContext'
import HomePage from '../page'

export default function WatchlistPage() {
  const { updateFilters } = useFilters()
  const { setSelectedMenuItem } = useSidebar()
  const hasSetFilter = useRef(false)

  // Enable watchlist filter on mount
  useEffect(() => {
    if (!hasSetFilter.current) {
      hasSetFilter.current = true
      updateFilters({ watchlistOnly: true })
      setSelectedMenuItem('watchlist')
    }

    // Disable watchlist filter when leaving the page
    return () => {
      updateFilters({ watchlistOnly: false })
      setSelectedMenuItem('')
      hasSetFilter.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <HomePage />
}
