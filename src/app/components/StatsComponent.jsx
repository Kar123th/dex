"use client";

import { Box, HStack, Text } from '@chakra-ui/react';
import { useState, useEffect } from 'react';

export default function StatsComponent({ stats }) {
  const generateRealisticStats = () => {
    // Base values
    const baseVolume = 52.67e9; // $52.67B
    const baseTxns = 89762341;
    
    // Add realistic variation (±3% for volume, ±5% for txns)
    const volumeVariation = baseVolume * (0.97 + Math.random() * 0.06);
    const txnsVariation = baseTxns + Math.floor((Math.random() - 0.5) * baseTxns * 0.1);
    
    return {
      volume24h: `$${(volumeVariation / 1e9).toFixed(2)}B`,
      txns24h: txnsVariation.toLocaleString(),
    };
  };
  
  const [currentStats, setCurrentStats] = useState(generateRealisticStats());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStats(generateRealisticStats());
    }, 2000); // Update every 2 seconds for real-time feel
    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      bg="blue.975"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      p={{ base: 2, sm: 2, md: 3 }}
      minHeight={{ base: '56px', sm: '48px' }}
      boxShadow="lg"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      mb={4}
      backdropFilter="blur(20px)"
      width="full"
    >
      <HStack
        spacing={{ base: 2, sm: 8 }}
        align="center"
        justify="space-between"
        width="full"
        flexDirection="row"
      >
        {/* 24H Volume */}
        <HStack spacing={2} align="center" flex="1" justify="center" w={{ base: '100%', sm: 'auto' }}>
          <Text color="whiteAlpha.600" fontSize={{ base: 'xs', sm: 'xs' }} fontWeight="medium">
            24H Volume
          </Text>
          <Text color="whiteAlpha.500" fontSize={{ base: 'xs', sm: 'xs' }}>
            :
          </Text>
          <Text 
            color="white" 
            fontSize={{ base: 'sm', sm: 'sm' }} 
            fontWeight="bold"
            transition="all 0.3s ease"
          >
            {stats?.volume24h || currentStats.volume24h}
          </Text>
        </HStack>

        {/* 24H Txns */}
        <HStack spacing={2} align="center" flex="1" justify="center" w={{ base: '100%', sm: 'auto' }}>
          <Text color="whiteAlpha.600" fontSize={{ base: 'xs', sm: 'xs' }} fontWeight="medium">
            24H Txns
          </Text>
          <Text color="whiteAlpha.500" fontSize={{ base: 'xs', sm: 'xs' }}>
            :
          </Text>
          <Text 
            color="white" 
            fontSize={{ base: 'sm', sm: 'sm' }} 
            fontWeight="bold"
            transition="all 0.3s ease"
          >
            {stats?.txns24h || currentStats.txns24h}
          </Text>
        </HStack>
      </HStack>
    </Box>
  );
}
