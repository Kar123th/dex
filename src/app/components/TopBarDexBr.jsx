"use client";

import { Box, HStack, Button, Image, Text } from '@chakra-ui/react';
import { useContext, useEffect } from 'react';
import { DexBarContext } from '../../contexts/DexBarContext';
import { useSidebar } from '../../contexts/SidebarContext';

const SUI_DEXS = [
  { id: 'all', name: 'All DEXs', icon: '/chain-icons/sui.svg' },
  { id: 'summon', name: 'Summon', icon: '/dex-icons/summon.svg' },
  { id: 'bluefin', name: 'Bluefin', icon: '/dex-icons/bluefin.svg' },
  { id: 'cetus', name: 'Cetus', icon: '/dex-icons/cetus.jpg' },
  { id: 'turbos', name: 'Turbos Finance', icon: '/dex-icons/turbos.jpg' },
  { id: 'aftermath', name: 'Aftermath', icon: '/dex-icons/aftermath.webp' },
  { id: 'bluemove', name: 'BlueMove', icon: '/dex-icons/bluemove.webp' },
  { id: 'flowx', name: 'FlowX', icon: '/dex-icons/flowx.webp' },
];

const SOLANA_DEXS = [
  { id: 'all', name: 'All DEXs', icon: '/chain-icons/solana.svg' },
  { id: 'raydium', name: 'Raydium', icon: '/dex-icons/raydium.webp' },
  { id: 'meteora', name: 'Meteora', icon: '/dex-icons/meteora.webp' },
  { id: 'orca', name: 'Orca', icon: '/dex-icons/orca.webp' },
  { id: 'pumpswap', name: 'PumpSwap', icon: '/dex-icons/pumpswap.webp' },
  { id: 'pumpfun', name: 'PumpFun', icon: '/dex-icons/pumpfun.webp' },
];

export default function TopBarDexBr() {
  const { selectedDex, setSelectedDex } = useContext(DexBarContext);
  const { selectedChain } = useSidebar();
  const isSolana = selectedChain && selectedChain.toLowerCase() === 'solana';
  const isSui = selectedChain && selectedChain.toLowerCase() === 'sui';
  const DEXS = isSolana ? SOLANA_DEXS : SUI_DEXS;

  // Auto-select 'all' when chain changes to Solana or Sui
  useEffect(() => {
    if ((isSolana || isSui) && selectedDex !== 'all') {
      setSelectedDex('all');
    }
    // Only run when chain changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChain]);

  return (
    <Box
      bg="blue.975"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      p={2}
      mb={4}
      backdropFilter="blur(20px)"
      overflowX={{ base: 'auto', md: 'visible' }}
      width="100%"
    >
      <HStack
        spacing={{ base: 2, sm: 3, md: 4 }}
        align="center"
        justify={{ base: 'flex-start', md: 'space-between' }}
        w="full"
        minWidth={0}
      >
        {DEXS.map((dex, idx) => (
          <Button
            key={dex.id}
            size="sm"
            variant="ghost"
            bg="transparent"
            color={selectedDex === dex.id ? "gray.300" : "whiteAlpha.700"}
            _hover={{ bg: "whiteAlpha.200", color: "white" }}
            _active={{ bg: "whiteAlpha.300" }}
            fontWeight="medium"
            fontSize={{ base: 'xs', sm: 'sm' }}
            px={{ base: 1, sm: 2 }}
            py={1}
            h="auto"
            minW={0}
            borderRadius="lg"
            borderBottom={selectedDex === dex.id ? "2px solid" : "2px solid transparent"}
            borderBottomColor={selectedDex === dex.id ? "gray.300" : "transparent"}
            onClick={() => setSelectedDex(dex.id)}
            mb={2}
            flexShrink={0}
            style={{ maxWidth: '100%' }}
          >
            <HStack spacing={{ base: 2, sm: 3, md: 4 }} align="center" justify="center" w="full">
              <Image src={dex.icon} alt={dex.name} width="20px" height="20px" objectFit="contain" />
              <Text fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="medium" whiteSpace="nowrap">{dex.name}</Text>
            </HStack>
          </Button>
        ))}
      </HStack>
    </Box>
  );
}
