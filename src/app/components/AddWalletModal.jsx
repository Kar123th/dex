'use client';

import { useState } from 'react';
import { Box, VStack, HStack, Text, Input, Button, IconButton } from '@chakra-ui/react';
import { X } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import { useAccount } from 'wagmi';

export default function AddWalletModal({ isOpen, onClose }) {
  const [walletName, setWalletName] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const { refreshUser } = useUser();
  const { address: userAddress } = useAccount();

  const handleSubmit = async () => {
    if (!walletName || !walletAddress || !userAddress) return;

    setLoading(true);
    try {
      const response = await fetch('/api/users/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: userAddress,
          wallet: {
            name: walletName,
            address: walletAddress,
            chain: 'solana', // Default to Solana, can be made dynamic
          },
        }),
      });

      if (response.ok) {
        await refreshUser();
        setWalletName('');
        setWalletAddress('');
        onClose();
      }
    } catch (error) {
      console.error('Failed to add wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setWalletName('');
    setWalletAddress('');
  };

  if (!isOpen) return null;

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0,0,0,0.75)"
      backdropFilter="blur(4px)"
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
      onClick={onClose}
    >
      <Box
        bg="#0a0a0a"
        borderRadius="16px"
        width="500px"
        maxWidth="90vw"
        border="2px solid"
        borderColor="#1a1a1a"
        p={6}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <HStack justify="space-between" mb={6}>
          <Text fontSize="xl" fontWeight="semibold" color="white">
            Add Wallet
          </Text>
          <Box
            as="button"
            onClick={onClose}
            p={2}
            borderRadius="lg"
            _hover={{ bg: '#151515' }}
            cursor="pointer"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <X size={24} color="white" strokeWidth={2.5} />
          </Box>
        </HStack>

        {/* Form */}
        <VStack spacing={4} align="stretch">
          {/* Wallet Name */}
          <Box>
            <HStack spacing={2} color="gray.400" fontSize="sm" mb={2}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M13 3H3c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM3 11V5h10v6H3z"/>
              </svg>
              <Text>Give a name to the wallet</Text>
            </HStack>
            <Input
              value={walletName}
              onChange={(e) => setWalletName(e.target.value)}
              placeholder="Main Wallet"
              bg="#111"
              border="1px solid"
              borderColor="#222"
              borderRadius="lg"
              px={4}
              py={3}
              color="white"
              _placeholder={{ color: 'gray.500' }}
              _focus={{ borderColor: '#10b981', outline: 'none' }}
            />
          </Box>

          {/* Wallet Address */}
          <Box>
            <HStack spacing={2} color="gray.400" fontSize="sm" mb={2}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M12 1H4c-.6 0-1 .4-1 1v12c0 .6.4 1 1 1h8c.6 0 1-.4 1-1V2c0-.6-.4-1-1-1zm-1 12H5V3h6v10z"/>
              </svg>
              <Text>Enter wallet address</Text>
            </HStack>
            <Input
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder="0x..."
              bg="#111"
              border="1px solid"
              borderColor="#222"
              borderRadius="lg"
              px={4}
              py={3}
              color="white"
              fontFamily="mono"
              fontSize="sm"
              _placeholder={{ color: 'gray.500' }}
              _focus={{ borderColor: '#10b981', outline: 'none' }}
            />
          </Box>

          {/* Buttons */}
          <HStack spacing={3} pt={4}>
            <Button
              onClick={handleClear}
              flex={1}
              bg="#151515"
              color="gray.300"
              _hover={{ bg: '#1a1a1a' }}
              borderRadius="lg"
              fontWeight="medium"
            >
              Clear Fields
            </Button>
            <Button
              onClick={handleSubmit}
              isDisabled={!walletName || !walletAddress}
              isLoading={loading}
              flex={1}
              bg="#10b981"
              color="white"
              _hover={{ bg: '#059669' }}
              _disabled={{ bg: '#333', color: 'gray.500' }}
              borderRadius="lg"
              fontWeight="medium"
              leftIcon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M8 5v6M5 8h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              }
            >
              Add wallet
            </Button>
          </HStack>
        </VStack>
      </Box>
    </Box>
  );
}
