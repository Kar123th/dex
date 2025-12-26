'use client'

import { useEffect } from 'react'
import { Box } from '@chakra-ui/react'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'
import AlertsModal from './AlertsModal'
import SearchModal from './SearchModal'
import { useSidebar } from '@/contexts/SidebarContext'

export default function LayoutContent({ children }) {
  const { isCollapsed, isAlertsModalOpen, setIsAlertsModalOpen, showSidebar, isSearchModalOpen, setIsSearchModalOpen } = useSidebar()

  // Global keyboard shortcut for Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+K or Cmd+K to open search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsSearchModalOpen]);

  return (
    <Box display="flex" minHeight="100vh" height="100vh" overflow="hidden">
      {/* Mobile Navigation */}
      <MobileNav />

      {/* Sidebar - handles its own visibility */}
      <Sidebar showSidebar={showSidebar} />

      <Box
        as="main"
        marginLeft={{ base: 0, md: showSidebar ? (isCollapsed ? "60px" : "220px") : 0 }}
        marginTop={{ base: "60px", md: 0 }}
        flex={1}
        overflowX="hidden"
        overflowY="scroll"
        transition="margin-left 0.3s ease"
        bg="blue.975"
        height="100%"
      >
        {children}
      </Box>

      {/* Global AlertsModal - Available on all pages */}
      <AlertsModal
        isOpen={isAlertsModalOpen}
        onClose={() => setIsAlertsModalOpen(false)}
      />

      {/* Global SearchModal - Available on all pages, rendered at root level */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />
    </Box>
  )
}
