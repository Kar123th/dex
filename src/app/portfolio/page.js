'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { useAccount } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { Box, VStack, HStack, Text, Button, IconButton, Grid, GridItem, Skeleton, SkeletonCircle } from '@chakra-ui/react';
import { Wallet, Plus, Trash2, Eye } from 'lucide-react';
import AddWalletModal from '../components/AddWalletModal';

export default function PortfolioPage() {
  const { user, loading, refreshUser } = useUser();
  const { isConnected, address: userAddress } = useAccount();
  const { openConnectModal } = useConnectModal();
  const [isAddWalletModalOpen, setIsAddWalletModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('All Chains');
  const [removingWallet, setRemovingWallet] = useState(null);
  const [isWalletReady, setIsWalletReady] = useState(false);

  const tabs = ['All Chains', 'Solana', 'SUI'];
  const portfolioItems = user?.portfolio || [];
  const allTrackedWallets = user?.metadata?.trackedWallets || [];
  
  // Filter wallets by selected chain
  const trackedWallets = selectedTab === 'All Chains' 
    ? allTrackedWallets
    : allTrackedWallets.filter(w => w.chain?.toLowerCase() === selectedTab.toLowerCase());
  
  const trackedWalletsCount = allTrackedWallets.length;
  const [walletBalances, setWalletBalances] = useState({});

  // Wait for wallet to be ready (handle wallet injection delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsWalletReady(true);
    }, 1500); // Wait 1.5 seconds for wallet to inject

    return () => clearTimeout(timer);
  }, []);

  // Fetch real Solana wallet balances
  useEffect(() => {
    async function fetchSolanaBalances() {
      const solanaWallets = allTrackedWallets.filter(w => w.chain?.toLowerCase() === 'solana');
      
      if (solanaWallets.length === 0) {

        return;
      }


      
      for (const wallet of solanaWallets) {
        try {

          
          // Use QuickNode RPC endpoint
          const response = await fetch('https://wild-broken-arm.solana-mainnet.quiknode.pro/f93587081d5b8b1919242f91ad7be4761aa68d5a/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: 1,
              method: 'getBalance',
              params: [wallet.address]
            })
          });
          
          const data = await response.json();

          
          if (data.result && typeof data.result.value === 'number') {
            // Convert lamports to SOL (1 SOL = 1,000,000,000 lamports)
            const solBalance = data.result.value / 1000000000;

            
            setWalletBalances(prev => ({
              ...prev,
              [wallet.address]: {
                sol: solBalance,
                usd: solBalance * 240 // Approximate SOL price, you can fetch real price
              }
            }));
          } else if (data.error) {
            console.error('RPC Error:', data.error);
          }
        } catch (error) {
          console.error('Failed to fetch balance for', wallet.address, error);
        }
      }
    }

    if (allTrackedWallets.length > 0) {
      fetchSolanaBalances();
    }
  }, [allTrackedWallets]);

  // Remove wallet function
  const handleRemoveWallet = async (walletAddress) => {
    if (!userAddress) return;
    
    setRemovingWallet(walletAddress);
    try {
      const response = await fetch('/api/users/portfolio', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: userAddress,
          walletAddress: walletAddress
        })
      });

      if (response.ok) {
        await refreshUser();
        // Remove from local state
        setWalletBalances(prev => {
          const newBalances = { ...prev };
          delete newBalances[walletAddress];
          return newBalances;
        });
      } else {
        console.error('Failed to remove wallet');
      }
    } catch (error) {
      console.error('Error removing wallet:', error);
    } finally {
      setRemovingWallet(null);
    }
  };

  if (loading || !isWalletReady) {
    return (
      <Box minH="100vh" bg="black" p={6}>
        <Box maxW="1400px" mx="auto">
          {/* Header Skeleton */}
          <HStack justify="space-between" mb={6}>
            <Skeleton height="40px" width="150px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
            <Skeleton height="40px" width="130px" borderRadius="lg" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
          </HStack>

          {/* Tabs Skeleton */}
          <HStack spacing={0} mb={6} borderBottom="1px solid" borderColor="#1a1a1a">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height="40px" width="100px" mr={2} startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
            ))}
          </HStack>

          {/* Stats Skeleton */}
          <Grid templateColumns="repeat(3, 1fr)" gap={4} mb={8}>
            {[1, 2, 3].map((i) => (
              <GridItem key={i}>
                <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" p={6}>
                  <Skeleton height="14px" width="120px" mb={3} startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                  <Skeleton height="36px" width="100px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                </Box>
              </GridItem>
            ))}
          </Grid>

          {/* Content Skeleton */}
          <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" p={6}>
            <VStack spacing={3} align="stretch">
              {[1, 2, 3].map((i) => (
                <HStack key={i} spacing={4}>
                  <SkeletonCircle size="48px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                  <VStack align="start" spacing={2} flex="1">
                    <Skeleton height="16px" width="150px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                    <Skeleton height="12px" width="200px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                  </VStack>
                  <Skeleton height="24px" width="80px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                  <Skeleton height="32px" width="80px" borderRadius="md" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                </HStack>
              ))}
            </VStack>
          </Box>
        </Box>
      </Box>
    );
  }

  if (!isConnected) {
    return (
      <Box minH="100vh" bg="black" display="flex" alignItems="center" justifyContent="center" p={4}>
        <VStack spacing={4}>
          <Wallet size={64} color="#666" strokeWidth={1.5} />
          <Text fontSize="2xl" fontWeight="bold" color="white">Connect your wallet</Text>
          <Text color="gray.400">Connect your wallet to view your portfolio</Text>
          <Button
            onClick={openConnectModal}
            bg="#10b981"
            color="white"
            _hover={{ bg: '#059669' }}
            px={6}
            py={3}
            borderRadius="lg"
            fontWeight="medium"
          >
            Connect Wallet
          </Button>
        </VStack>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="black" p={6}>
      <Box maxW="1400px" mx="auto">
        {/* Header */}
        <HStack justify="space-between" mb={6}>
          <Text fontSize="3xl" fontWeight="bold" color="white">Portfolio</Text>
          <Button
            onClick={() => setIsAddWalletModalOpen(true)}
            bg="#10b981"
            color="white"
            _hover={{ bg: '#059669' }}
            leftIcon={<Plus size={20} />}
            px={4}
            py={2}
            borderRadius="lg"
            fontWeight="medium"
          >
            Add wallet
          </Button>
        </HStack>

        {/* Tabs */}
        <HStack spacing={0} mb={6} borderBottom="1px solid" borderColor="#1a1a1a">
          {tabs.map((tab) => (
            <Box
              key={tab}
              as="button"
              onClick={() => setSelectedTab(tab)}
              px={5}
              py={3}
              fontWeight="medium"
              fontSize="sm"
              color={selectedTab === tab ? 'white' : 'gray.500'}
              borderBottom={selectedTab === tab ? '2px solid' : '2px solid transparent'}
              borderColor={selectedTab === tab ? '#10b981' : 'transparent'}
              bg="transparent"
              _hover={{ color: selectedTab === tab ? 'white' : 'gray.300', bg: selectedTab === tab ? 'transparent' : '#0a0a0a' }}
              transition="all 0.2s"
              cursor="pointer"
              position="relative"
              marginBottom="-1px"
            >
              {tab}
            </Box>
          ))}
        </HStack>

        {/* Portfolio Stats */}
        <Grid templateColumns="repeat(3, 1fr)" gap={4} mb={8}>
          <GridItem>
            <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" p={6}>
              <Text color="gray.400" fontSize="sm" mb={2}>TOTAL VALUE</Text>
              <Text fontSize="3xl" fontWeight="bold" color="white">
                ${Object.values(walletBalances).reduce((sum, bal) => sum + (bal.usd || 0), 0).toFixed(2)}
              </Text>
            </Box>
          </GridItem>
          <GridItem>
            <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" p={6}>
              <Text color="gray.400" fontSize="sm" mb={2}>24H CHANGE</Text>
              <Text fontSize="3xl" fontWeight="bold" color="gray.500">-</Text>
            </Box>
          </GridItem>
          <GridItem>
            <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" p={6}>
              <Text color="gray.400" fontSize="sm" mb={2}>TRACKED WALLETS</Text>
              <Text fontSize="3xl" fontWeight="bold" color="white">{trackedWalletsCount}</Text>
            </Box>
          </GridItem>
        </Grid>

        {/* Tracked Wallets Section */}
        {trackedWallets.length > 0 && (
          <Box mb={6}>
            <Text fontSize="lg" fontWeight="bold" color="white" mb={4}>
              Tracked Wallets ({trackedWallets.length})
            </Text>
            <VStack spacing={3} align="stretch">
              {trackedWallets.map((wallet, index) => (
                <Box
                  key={index}
                  bg="#0a0a0a"
                  border="2px solid"
                  borderColor="#1a1a1a"
                  borderRadius="xl"
                  p={4}
                  _hover={{ borderColor: '#222' }}
                  transition="all 0.2s"
                >
                  <HStack justify="space-between" align="start">
                    <HStack spacing={4} flex="1">
                      <Box bg="#1a1a1a" p={3} borderRadius="lg">
                        <Wallet size={24} color="#10b981" />
                      </Box>
                      <VStack align="start" spacing={0} flex="1">
                        <Text fontSize="md" fontWeight="semibold" color="white">
                          {wallet.name}
                        </Text>
                        <Text fontSize="sm" color="gray.400" fontFamily="mono">
                          {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                        </Text>
                        {walletBalances[wallet.address] && (
                          <HStack spacing={2} mt={1}>
                            <Text fontSize="sm" color="#10b981" fontWeight="medium">
                              {walletBalances[wallet.address].sol.toFixed(4)} SOL
                            </Text>
                            <Text fontSize="xs" color="gray.500">
                              ≈ ${walletBalances[wallet.address].usd.toFixed(2)}
                            </Text>
                          </HStack>
                        )}
                      </VStack>
                    </HStack>
                    <HStack spacing={3}>
                      <Box bg="#111" px={3} py={1} borderRadius="md">
                        <Text fontSize="xs" color="#10b981" fontWeight="medium" textTransform="uppercase">
                          {wallet.chain || 'Solana'}
                        </Text>
                      </Box>
                      <Button
                        size="sm"
                        bg="#1a1a1a"
                        color="gray.400"
                        _hover={{ bg: '#ef4444', color: 'white' }}
                        borderRadius="md"
                        px={3}
                        py={1.5}
                        fontSize="xs"
                        fontWeight="medium"
                        isLoading={removingWallet === wallet.address}
                        onClick={() => handleRemoveWallet(wallet.address)}
                      >
                        Remove
                      </Button>
                    </HStack>
                  </HStack>
                </Box>
              ))}
            </VStack>
          </Box>
        )}

        {/* Empty State or Portfolio Items */}
        {portfolioItems.length === 0 && trackedWallets.length === 0 ? (
          <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" p={16}>
            <VStack spacing={4}>
              <Wallet size={64} color="#333" strokeWidth={1.5} />
              <Text fontSize="xl" fontWeight="semibold" color="white">
                You&apos;re not tracking any wallets yet.
              </Text>
              <Text color="gray.400">
                Add a wallet to start tracking your portfolio
              </Text>
              <Button
                onClick={() => setIsAddWalletModalOpen(true)}
                bg="#10b981"
                color="white"
                _hover={{ bg: '#059669' }}
                leftIcon={<Plus size={20} />}
                px={6}
                py={3}
                borderRadius="lg"
                fontWeight="medium"
              >
                Add a wallet
              </Button>
            </VStack>
          </Box>
        ) : (
          <Box bg="#0a0a0a" border="2px solid" borderColor="#1a1a1a" borderRadius="xl" overflow="hidden">
            <Box as="table" width="100%">
              <Box as="thead">
                <Box as="tr" borderBottom="2px solid" borderColor="#1a1a1a">
                  <Box as="th" textAlign="left" p={4} color="gray.400" fontWeight="medium" fontSize="sm">ASSET</Box>
                  <Box as="th" textAlign="right" p={4} color="gray.400" fontWeight="medium" fontSize="sm">AMOUNT</Box>
                  <Box as="th" textAlign="right" p={4} color="gray.400" fontWeight="medium" fontSize="sm">PRICE USD</Box>
                  <Box as="th" textAlign="right" p={4} color="gray.400" fontWeight="medium" fontSize="sm">1H</Box>
                  <Box as="th" textAlign="right" p={4} color="gray.400" fontWeight="medium" fontSize="sm">24H</Box>
                  <Box as="th" textAlign="right" p={4} color="gray.400" fontWeight="medium" fontSize="sm">ACTIONS</Box>
                </Box>
              </Box>
              <Box as="tbody">
                {portfolioItems.map((item, idx) => (
                  <Box 
                    key={idx} 
                    as="tr" 
                    borderBottom="2px solid" 
                    borderColor="#1a1a1a"
                    _hover={{ bg: '#111' }}
                    transition="background 0.2s"
                  >
                    <Box as="td" p={4}>
                      <HStack spacing={3}>
                        <Box w="32px" h="32px" bgGradient="linear(to-br, purple.500, blue.500)" borderRadius="full" />
                        <VStack align="flex-start" spacing={0}>
                          <Text color="white" fontWeight="medium">{item.tokenSymbol}</Text>
                          <Text color="gray.400" fontSize="sm">{item.tokenName}</Text>
                        </VStack>
                      </HStack>
                    </Box>
                    <Box as="td" p={4} textAlign="right" color="white">{item.amount || '0.00'}</Box>
                    <Box as="td" p={4} textAlign="right" color="white">${item.averageBuyPrice || '0.00'}</Box>
                    <Box as="td" p={4} textAlign="right" color="#10b981">+0.26%</Box>
                    <Box as="td" p={4} textAlign="right" color="#ef4444">-0.17%</Box>
                    <Box as="td" p={4}>
                      <HStack justify="flex-end" spacing={2}>
                        <IconButton
                          icon={<Eye size={18} />}
                          variant="ghost"
                          size="sm"
                          color="gray.400"
                          _hover={{ bg: '#1a1a1a', color: 'white' }}
                          aria-label="View"
                        />
                        <IconButton
                          icon={<Trash2 size={18} />}
                          variant="ghost"
                          size="sm"
                          color="gray.400"
                          _hover={{ bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
                          aria-label="Delete"
                        />
                      </HStack>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Add Wallet Modal */}
      <AddWalletModal
        isOpen={isAddWalletModalOpen}
        onClose={() => setIsAddWalletModalOpen(false)}
      />
    </Box>
  );
}
