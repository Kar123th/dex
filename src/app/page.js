'use client';
import { useState } from 'react';
import { Box, VStack, Heading, Text } from '@chakra-ui/react'
import PairsTable from './components/PairsTable';
import StatsComponent from './components/StatsComponent';
import AdComponent from './components/AdComponent';
import FilterBar from './components/FilterBar';
import TopBar from './components/TopBar';
import TopBarDexBr from './components/TopBarDexBr';
import WatchlistFilter from './components/WatchlistFilter';
import { useSidebar } from '@/contexts/SidebarContext';
import { useFilters } from '@/contexts/FilterContext';

export default function Home() {
  const { selectedMenuItem } = useSidebar();
  const { updateFilters } = useFilters();
  const [selectedWatchlistList, setSelectedWatchlistList] = useState('main');

  const handleFiltersChange = (newFilters) => {
    updateFilters(newFilters);
  };

  const handleChainsChange = (selectedChains) => {
    // Handle chain selection change

  };

  // Check if we should show the TopBar
  const shouldShowTopBar = selectedMenuItem === 'new-pairs' || selectedMenuItem === 'gainers-losers';

  const renderContent = () => {
    switch (selectedMenuItem) {
      case 'new-pairs':
        return (
          <VStack spacing={2} align="stretch" maxWidth="full" overflow="visible">
            <AdComponent adData={{
              title: "Discover New Opportunities",
              subtitle: "Be the first to find trending tokens",
              image: "/ads/ad.png",
              url: "https://example.com"
            }} />
            <StatsComponent />
            <FilterBar onFiltersChange={handleFiltersChange} />
            <PairsTable chain={null} />
          </VStack>
        );

      case 'gainers-losers':
        return (
          <VStack spacing={2} align="stretch" maxWidth="full" overflow="visible">
            <AdComponent adData={{
              title: "📈📉 Top Gainers & Losers",
              subtitle: "Discover the biggest movers in DeFi",
              image: "/ads/ad.png",
              url: "https://example.com"
            }} />
            <StatsComponent />
            <FilterBar onFiltersChange={handleFiltersChange} />
            <PairsTable chain={null} />
          </VStack>
        );

      case 'portfolio':
        return (
          <VStack spacing={2} align="stretch" maxWidth="full">
            <Box
              bg="blue.975"
              borderRadius="xl"
              border="1px solid"
              borderColor="whiteAlpha.200"
              p={8}
              textAlign="center"
            >
              <Heading size="md" color="white" mb={2}>💼 Portfolio Tracker</Heading>
              <Text color="whiteAlpha.600">Track your DeFi investments across all chains. Coming soon!</Text>
            </Box>
          </VStack>
        );

      case 'advertise':
        return (
          <VStack spacing={2} align="stretch" maxWidth="full">
            <Box
              bg="blue.975"
              borderRadius="xl"
              border="1px solid"
              borderColor="whiteAlpha.200"
              p={8}
              textAlign="center"
            >
              <Heading size="md" color="white" mb={2}>📢 Advertise with Us</Heading>
              <Text color="whiteAlpha.600">Promote your project to our DeFi community. Contact us for rates!</Text>
            </Box>
          </VStack>
        );

      case 'watchlist':
        return (
          <VStack spacing={2} align="stretch" maxWidth="full">
            <WatchlistFilter
              selectedList={selectedWatchlistList}
              onListChange={setSelectedWatchlistList}
            />
            <StatsComponent />
            <FilterBar onFiltersChange={handleFiltersChange} />
            <PairsTable chain={null} watchlistListId={selectedWatchlistList} />
          </VStack>
        );

      default:
        return (
          <VStack spacing={2} align="stretch" maxWidth="full">
            <AdComponent adData={{
              title: "Trade with the Best DeFi Platform",
              subtitle: "Click to learn more",
              image: "/ads/ad.png",
              url: "https://example.com"
            }} />
            <StatsComponent />
            <FilterBar onFiltersChange={handleFiltersChange} />
            <PairsTable chain={null} />
          </VStack>
        );
    }
  };

  return (
    <Box minHeight="100vh" bg="blue.975">
      <Box p={{ base: 2, md: 6 }} pb={0}>
        {renderContent()}
      </Box>
    </Box>
  );
}