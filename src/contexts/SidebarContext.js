'use client'

import { createContext, useContext, useState } from 'react'

const SidebarContext = createContext()

export function SidebarProvider({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [selectedChain, setSelectedChain] = useState('sui') // Default to Sui
  const [selectedMenuItem, setSelectedMenuItem] = useState('') // Default to empty
  const [isAlertsModalOpen, setIsAlertsModalOpen] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true) // Control sidebar visibility
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false) // Control search modal

  return (
    <SidebarContext.Provider value={{
      isCollapsed,
      setIsCollapsed,
      selectedChain,
      setSelectedChain,
      selectedMenuItem,
      setSelectedMenuItem,
      isAlertsModalOpen,
      setIsAlertsModalOpen,
      showSidebar,
      setShowSidebar,
      isSearchModalOpen,
      setIsSearchModalOpen
    }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider')
  }
  return context
}
