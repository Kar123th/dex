
"use client";


import { Box, VStack } from '@chakra-ui/react';
import PairsTable from '../components/PairsTable';
import TopBarDexBr from '../components/TopBarDexBr';
import AdComponent from '../components/AdComponent';
import FilterBar from '../components/FilterBar';
import StatsComponent from '../components/StatsComponent';
import { useState } from 'react';


const suiDexes = [
  { label: 'All DEXes', value: 'all', icon: '/dex-icons/abstractswap.webp' },
  { label: 'Cetus', value: 'Cetus', icon: '/dex-icons/abstractswap.webp' },
  { label: 'Turbos', value: 'Turbos', icon: '/dex-icons/abstractswap.webp' },
  { label: 'Bluefin', value: 'Bluefin', icon: '/dex-icons/bluefin.svg' },
  { label: 'Summon', value: 'Summon', icon: '/dex-icons/summon.svg' },
];

export default function SuiPage() {
  const [selectedDex, setSelectedDex] = useState('all');

  return (
    <Box minHeight="100vh" bg="blue.975">
      <Box px={{ base: 2, md: 6 }} pt={{ base: 2, md: 6 }} pb={0}>
        {/* DEX Bar for Sui DEXes */}
        <TopBarDexBr dexes={suiDexes} selectedDex={selectedDex} setSelectedDex={setSelectedDex} />
        <AdComponent adData={{}} />
      </Box>
      <FilterBar />
      <Box px={{ base: 2, md: 6 }} pt={2}>
        <VStack spacing={2} align="stretch" maxWidth="full">
          <StatsComponent />
          <PairsTable chain="sui" selectedDex={selectedDex} />
        </VStack>
      </Box>
    </Box>
  );
}
