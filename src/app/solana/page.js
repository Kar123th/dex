
import { Box, VStack } from '@chakra-ui/react';
import PairsTable from '../components/PairsTable';
import TopBarDexBr from '../components/TopBarDexBr';
import AdComponent from '../components/AdComponent';
import FilterBar from '../components/FilterBar';
import StatsComponent from '../components/StatsComponent';

export default function SolanaPage() {
  return (
    <Box minHeight="100vh" bg="blue.975">
      <Box px={{ base: 2, md: 6 }} pt={{ base: 2, md: 6 }}>
        <TopBarDexBr />
        <Box mt={2}>
          <AdComponent adData={{}} />
        </Box>
      </Box>
      <FilterBar />
      <Box px={{ base: 2, md: 6 }} pt={2}>
        <VStack spacing={2} align="stretch" maxWidth="full">
          <StatsComponent />
          <PairsTable chain="solana" />
        </VStack>
      </Box>
    </Box>
  );
}
