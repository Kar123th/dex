'use client'

import { useState } from 'react'
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
} from '@chakra-ui/react'
import { X, Zap, Info } from 'lucide-react'

const BoostModal = ({ isOpen, onClose, tokenSymbol = 'TOKEN' }) => {
  const [selectedBoost, setSelectedBoost] = useState(null)

  if (!isOpen) return null

  const boostPacks = [
    { id: '10x', multiplier: '10x', duration: '12 hours', price: '$99' },
    { id: '30x', multiplier: '30x', duration: '12 hours', price: '$249' },
    { id: '50x', multiplier: '50x', duration: '12 hours', price: '$399' },
    { id: '100x', multiplier: '100x', duration: '24 hours', price: '$899' },
    { id: '500x', multiplier: '500x', duration: '24 hours', price: '$3,999' },
  ]

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0,0,0,0.85)"
      backdropFilter="blur(8px)"
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <Box
        bg="#0a0a0a"
        borderRadius="16px"
        width="600px"
        maxWidth="90vw"
        maxHeight="90vh"
        overflowY="auto"
        border="2px solid"
        borderColor="#1a1a1a"
        boxShadow="0 8px 32px rgba(0,0,0,0.8)"
        css={{
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: 'rgba(255, 255, 255, 0.2)',
          },
        }}
      >
        {/* Header */}
        <HStack justify="space-between" px={6} py={4} borderBottom="1px solid" borderColor="#1a1a1a">
          <HStack spacing={3}>
            <Text fontSize="24px" fontWeight="700" color="white" letterSpacing="wide">
              Give <Text as="span" color="#f59e0b">hope</Text> a <Zap size={24} color="#f59e0b" fill="#f59e0b" style={{ display: 'inline', verticalAlign: 'middle' }} /> <Text as="span" color="#f59e0b">Boost</Text>
            </Text>
          </HStack>
          <Box
            as="button"
            onClick={onClose}
            p={2}
            borderRadius="lg"
            _hover={{ bg: '#222', color: '#10b981' }}
            cursor="pointer"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <X size={24} color="white" strokeWidth={2.5} />
          </Box>
        </HStack>

        <Box px={6} py={5}>
          {/* Info Section */}
          <HStack
            bg="#1a1a1a"
            p={3}
            borderRadius="lg"
            mb={4}
            spacing={3}
          >
            <Info size={20} color="#f59e0b" />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontSize="14px" fontWeight="600" color="white">
                Showcase your support, boost <Text as="span" fontWeight="700" color="#f59e0b">Trending Score</Text> and unlock the <Text as="span" fontWeight="700" color="#f59e0b">Golden Ticker!</Text>
              </Text>
            </VStack>
          </HStack>

          {/* Boost Packs */}
          <Text fontSize="16px" fontWeight="700" color="white" mb={3}>
            Choose a boost pack:
          </Text>

          <VStack spacing={3} mb={5}>
            {boostPacks.map((pack) => (
              <Box
                key={pack.id}
                w="100%"
                bg={selectedBoost === pack.id ? '#1a1a1a' : '#111'}
                border="2px solid"
                borderColor={selectedBoost === pack.id ? '#f59e0b' : '#222'}
                borderRadius="12px"
                p={4}
                cursor="pointer"
                _hover={{ borderColor: '#f59e0b', bg: '#1a1a1a' }}
                transition="all 0.2s"
                onClick={() => setSelectedBoost(pack.id)}
              >
                <HStack justify="space-between" align="center">
                  <HStack spacing={3}>
                    <Zap size={32} color="#f59e0b" fill={selectedBoost === pack.id ? "#f59e0b" : "none"} />
                    <VStack align="start" spacing={0}>
                      <Text fontSize="24px" fontWeight="700" color="white">
                        {pack.multiplier}
                      </Text>
                      <Text fontSize="12px" color="#888">
                        {pack.duration}
                      </Text>
                    </VStack>
                  </HStack>
                  <Text fontSize="20px" fontWeight="700" color="white">
                    {pack.price}
                  </Text>
                </HStack>
              </Box>
            ))}
          </VStack>

          {/* Golden Ticker Info */}
          <Box
            bg="linear-gradient(135deg, #1a1a1a 0%, #2a2a0a 100%)"
            border="1px solid #f59e0b"
            borderRadius="12px"
            p={4}
            mb={4}
          >
            <HStack justify="space-between" mb={2}>
              <HStack spacing={2}>
                <Text fontSize="16px" fontWeight="700" color="#f59e0b">
                  Golden Ticker
                </Text>
                <Text fontSize="14px" color="white">
                  unlocks at
                </Text>
                <Text fontSize="16px" fontWeight="700" color="#f59e0b">
                  500 boosts
                </Text>
              </HStack>
            </HStack>
            
            <Box bg="#111" borderRadius="8px" p={3} mb={2}>
              <HStack justify="space-between" mb={1}>
                <Text fontSize="12px" color="#888">Boosts active: 110</Text>
                <Text fontSize="12px" color="#888">Boosts needed: 390</Text>
              </HStack>
              <Box w="100%" h="6px" bg="#222" borderRadius="full" overflow="hidden">
                <Box w="22%" h="100%" bg="#f59e0b" />
              </Box>
            </Box>

            <VStack align="start" spacing={1}>
              <HStack spacing={2}>
                <Box w="20px" h="20px" bg="#1a1a1a" borderRadius="md" display="flex" alignItems="center" justifyContent="center">
                  <Text fontSize="10px">💰</Text>
                </Box>
                <Text fontSize="12px" color="#ccc">
                  <Text as="span" fontWeight="700" color="#f59e0b">{tokenSymbol}</Text> / SOL
                </Text>
              </HStack>
            </VStack>
          </Box>

          {/* Action Buttons */}
          <HStack spacing={3}>
            <Button
              flex={1}
              size="lg"
              bg="transparent"
              color="white"
              border="1px solid #333"
              _hover={{ bg: '#1a1a1a', borderColor: '#555' }}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              flex={1}
              size="lg"
              bg="#f59e0b"
              color="white"
              _hover={{ bg: '#d97706' }}
              _disabled={{ opacity: 0.5, cursor: 'not-allowed' }}
              isDisabled={!selectedBoost}
              leftIcon={<Zap size={20} />}
            >
              Boost Now
            </Button>
          </HStack>
        </Box>
      </Box>
    </Box>
  )
}

export default BoostModal
