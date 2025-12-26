import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Box, HStack, Text, Image, Skeleton } from '@chakra-ui/react';
import { Zap } from 'lucide-react';

// API fetcher for hot pairs
async function fetchHotPairs(chainId = 'all') {
  // Simple localStorage cache for hot pairs
  const cacheKey = `hotPairs_${chainId}`;
  const cacheExpiry = 5 * 60 * 1000; // 5 minutes
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < cacheExpiry) {
        return parsed.data;
      }
    }
    const res = await fetch(`/api/pairs/hot?chainId=${chainId}`);
    if (!res.ok) throw new Error('Failed to fetch hot pairs');
    const data = await res.json();
    localStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: Date.now() }));
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
}

export default function HotBar({ chainId = 'all' }) {
  const [hotPairs, setHotPairs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Duplicate hotPairs for seamless loop
  const displayPairs = hotPairs.length > 0 ? [...hotPairs, ...hotPairs] : [];

  useEffect(() => {
    // Check cache first before setting loading state
    const cacheKey = `hotPairs_${chainId}`;
    const cacheExpiry = 5 * 60 * 1000;
    const cached = localStorage.getItem(cacheKey);
    
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < cacheExpiry) {
          // Use cached data immediately - no loading state
          setHotPairs(Array.isArray(parsed.data) ? parsed.data.slice(0, 8) : []);
          setLoading(false);
          return;
        }
      } catch (e) {
        console.error('Cache parse error:', e);
      }
    }
    
    // Only show loading if no cache
    setLoading(true);
    fetchHotPairs(chainId).then((pairs) => {
      setHotPairs(Array.isArray(pairs) ? pairs.slice(0, 8) : []);
      setLoading(false);
    });
  }, [chainId]);

  return (
    <Box
      bg="blue.975"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      p={3}
      mb={4}
      backdropFilter="blur(20px)"
      maxWidth="1348px"
      width="200%"
      mx="auto"
      fontFamily="Dex"
      overflowX="hidden"
      position="relative"
    >
      {loading ? (
        // Skeleton loading
        <HStack spacing={2} width="100%">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton
              key={idx}
              height="44px"
              width="160px"
              borderRadius="lg"
              startColor="whiteAlpha.100"
              endColor="whiteAlpha.200"
              flexShrink={0}
            />
          ))}
        </HStack>
      ) : (
        <motion.div
          style={{ 
            display: "flex", 
            flexDirection: "row", 
            alignItems: "center", 
            gap: "8px",
            width: "max-content"
          }}
          animate={{
            x: [0, -1340],
          }}
          transition={{
            x: {
              duration: 30,
              ease: "linear",
              repeat: Infinity,
              repeatType: "loop",
            },
          }}
        >
          {displayPairs.map((pair, idx) => (
            <Box
              key={pair.address ? pair.address + idx : idx}
              bg={'whiteAlpha.100'}
              borderRadius="lg"
              px={3}
              py={2}
              display="flex"
              alignItems="center"
              minW="80px"
              mr={2}
              whiteSpace="nowrap"
            >
              {/* Position number in white */}
              <Text fontSize="xs" fontWeight="bold" color="white" mr={2}>
                #{(idx % hotPairs.length) + 1}
              </Text>
              {/* Token logo */}
              <Image
                src={pair.logo || '/chain-icons/abstract.webp'}
                alt={pair.symbol}
                width="20px"
                height="20px"
                objectFit="contain"
                mr={2}
              />
              {/* Token ticker */}
              <Text fontSize="xs" fontWeight="bold" color="white" mr={2}>
                {pair.ticker}
              </Text>
              {/* Thunder icon and random boosted number */}
              <HStack spacing={1} align="center">
                <Zap size={14} color="#FFD700" fill="#FFD700" />
                <Text color="yellow.400" fontSize="xs" fontWeight="bold">
                  {50 + Math.floor(Math.random() * 51)}
                </Text>
              </HStack>
            </Box>
          ))}
        </motion.div>
      )}
    </Box>
  );
}
