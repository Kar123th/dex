"use client";

import {
  Box,
  HStack,
  Text,
  Button,
  Image,
} from '@chakra-ui/react'
import { useSidebar } from '@/contexts/SidebarContext'

export default function TopBar({ selectedChains = ['all'], onChainsChange }) {
  const { selectedChain, setSelectedChain } = useSidebar()

  // All available chains
  const allChains = [
    { id: 'all', name: 'All Chains', icon: '/chain-icons/ethereum.svg' },
    { id: 'solana', name: 'Solana', icon: '/chain-icons/solana.svg' },
    { id: 'sui', name: 'Sui', icon: '/chain-icons/sui.svg' },
    { id: 'ethereum', name: 'Ethereum', icon: '/chain-icons/ethereum.svg' },
    { id: 'base', name: 'Base', icon: '/chain-icons/base.svg' },
    { id: 'bsc', name: 'BSC', icon: '/chain-icons/bsc.svg' },
    { id: 'polygon', name: 'Polygon', icon: '/chain-icons/polygon.svg' },
    { id: 'arbitrum', name: 'Arbitrum', icon: '/chain-icons/arbitrum.svg' },
    { id: 'avalanche', name: 'Avalanche', icon: '/chain-icons/avalanche.svg' },
    { id: 'ton', name: 'TON', icon: '/chain-icons/ton.webp' },
    { id: 'xrpl', name: 'XRPL', icon: '/chain-icons/xrpl.webp' },
    { id: 'pulsechain', name: 'PulseChain', icon: '/chain-icons/pulsechain.webp' },
    { id: 'abstract', name: 'Abstract', icon: '/chain-icons/abstract.webp' },
  ]

  const handleChainSelect = (chainId) => {
    setSelectedChain(chainId)
    onChainsChange?.(chainId)
  }

  const isChainSelected = (chainId) => {
    return selectedChain === chainId || (chainId === 'all' && !selectedChain)
  }

  return (
    <Box
      bg="blue.975"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      p={3}
      mb={4}
      backdropFilter="blur(20px)"
    >
      {/* All chains displayed horizontally */}
      <HStack spacing={2} wrap="wrap" align="center" justify="space-between" w="full">
        {allChains.map((chain) => (
          <Button
            key={chain.id}
            size="sm"
            variant="ghost"
            bg="transparent"
            color={isChainSelected(chain.id) ? "gray.300" : "whiteAlpha.700"}
            _hover={{ 
              bg: "whiteAlpha.200",
              color: "white"
            }}
            _active={{ bg: "whiteAlpha.300" }}
            fontWeight="medium"
            fontSize="xs"
            px={3}
            py={2}
            h="auto"
            minW="auto"
            flex="1"
            maxW="120px"
            borderRadius="lg"
            borderBottom={isChainSelected(chain.id) ? "2px solid" : "2px solid transparent"}
            borderBottomColor={isChainSelected(chain.id) ? "gray.300" : "transparent"}
            onClick={() => handleChainSelect(chain.id)}
            mb={2}
          >
            <HStack spacing={2} align="center">
              <Image
                src={chain.icon}
                alt={chain.name}
                width="16px"
                height="16px"
                objectFit="contain"
              />
              <Text fontSize="xs" fontWeight="medium">
                {chain.name}
              </Text>
            </HStack>
          </Button>
        ))}
      </HStack>
    </Box>
  )
}
