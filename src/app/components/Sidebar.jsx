"use client"

import React, { useState, useEffect } from 'react';
import Image from 'next/image'
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Button,
  IconButton,
  Flex,
} from '@chakra-ui/react'
import {
  Star,
  Bell,
  LayoutGrid,
  TreePalm,
  ArrowUpDown,
  WalletMinimal,
  Eye,
  ChevronLeft,
  User,
  Code2,
  Search,
} from 'lucide-react'
import { FaXTwitter, FaTelegram, FaDiscord } from 'react-icons/fa6'
import { ChevronUp } from 'lucide-react'
import { useSidebar } from '@/contexts/SidebarContext'
import { useUser } from '@/contexts/UserContext'
import { useFilters } from '@/contexts/FilterContext'
import { useAccount, useDisconnect } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'

import { useRouter } from 'next/navigation';

// Custom Separator component
const Separator = ({ bg, height = '1px', ...props }) => {
  return (
    <Box
      width="full"
      height={height}
      bg={bg || 'whiteAlpha.200'}
      {...props}
    />
  )
}

const Sidebar = ({ showSidebar = true }) => {

  const { isCollapsed, setIsCollapsed, selectedChain, setSelectedChain, selectedMenuItem, setSelectedMenuItem, setIsAlertsModalOpen, setIsSearchModalOpen } = useSidebar()
  const { address, isConnected } = useAccount()
  const { user, loading: userLoading } = useUser()
  const { toggleWatchlist, filters } = useFilters()
  const { openConnectModal } = useConnectModal()
  const { disconnect } = useDisconnect()

  // Detect mobile screen and force collapse on mobile
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setIsCollapsed]);

  // Set Sui as default chain in context on first render
  React.useEffect(() => {
    if (!selectedChain) {
      setSelectedChain('sui');
    }
  }, [selectedChain, setSelectedChain]);

  const effectiveSelectedChain = selectedChain || 'sui';

  const router = useRouter();

  const handleMenuItemClick = (itemId) => {
    if (itemId === 'search') {
      setIsSearchModalOpen(true)
    } else if (itemId === 'alerts') {
      setIsAlertsModalOpen(true)
    } else if (itemId === 'watchlist') {
      if (selectedMenuItem === 'watchlist') {
        // If already on watchlist, go back to home
        router.push('/')
        setSelectedMenuItem(null)
      } else {
        router.push('/watchlist')
        setSelectedMenuItem(itemId)
      }
    } else if (itemId === 'portfolio') {
      router.push('/portfolio')
      setSelectedMenuItem(itemId)
    } else if (itemId === 'multicharts') {
      router.push('/multicharts')
      setSelectedMenuItem(itemId)
    } else if (itemId === 'new-pairs' || itemId === 'gainers-losers') {
      // Navigate to home page first, then set the menu item
      router.push('/')
      setSelectedMenuItem(itemId)
    } else {
      setSelectedMenuItem(itemId)
    }
  }

  const menuItems = [
    { id: 'search', icon: <Search size={16} />, label: 'Search', active: selectedMenuItem === 'search' },
    { id: 'watchlist', icon: <Star size={16} />, label: 'Watchlist', active: selectedMenuItem === 'watchlist' },
    { id: 'alerts', icon: <Bell size={16} />, label: 'Alerts', active: selectedMenuItem === 'alerts' },
    { id: 'multicharts', icon: <LayoutGrid size={16} />, label: 'Multicharts', active: selectedMenuItem === 'multicharts' },
    { id: 'new-pairs', icon: <TreePalm size={16} />, label: 'New Pairs', active: selectedMenuItem === 'new-pairs' },
    { id: 'gainers-losers', icon: <ArrowUpDown size={16} />, label: 'Gainers & Losers', active: selectedMenuItem === 'gainers-losers' },
    { id: 'portfolio', icon: <WalletMinimal size={16} />, label: 'Portfolio', active: selectedMenuItem === 'portfolio' },
    { id: 'advertise', icon: <Eye size={16} />, label: 'Advertise', active: selectedMenuItem === 'advertise' },
    { id: 'api', icon: <Code2 size={16} />, label: 'API', active: selectedMenuItem === 'api' },
  ]

  const chains = [
    { name: 'Sui', icon: '/chain-icons/sui.svg', chainId: 'sui', active: effectiveSelectedChain === 'sui', disabled: false },
    { name: 'Solana', icon: '/chain-icons/solana.svg', chainId: 'solana', active: effectiveSelectedChain === 'solana', disabled: false },
    { name: 'Ethereum', icon: '/chain-icons/ethereum.svg', chainId: 'ethereum', active: effectiveSelectedChain === 'ethereum', disabled: true },
    { name: 'Base', icon: '/chain-icons/base.svg', chainId: 'base', active: effectiveSelectedChain === 'base', disabled: true },
    { name: 'BSC', icon: '/chain-icons/bsc.svg', chainId: 'bsc', active: effectiveSelectedChain === 'bsc', disabled: true },
    { name: 'Abstract', icon: '/chain-icons/abstract.webp', chainId: 'abstract', active: effectiveSelectedChain === 'abstract', disabled: true },
    { name: 'Pulse Chain', icon: '/chain-icons/pulsechain.webp', chainId: 'pulsechain', active: effectiveSelectedChain === 'pulsechain', disabled: true },
    { name: 'Polygon', icon: '/chain-icons/polygon.svg', chainId: 'polygon', active: effectiveSelectedChain === 'polygon', disabled: true },
    { name: 'Avalanche', icon: '/chain-icons/avalanche.svg', chainId: 'avalanche', active: effectiveSelectedChain === 'avalanche', disabled: true },
    { name: 'Arbitrum', icon: '/chain-icons/arbitrum.svg', chainId: 'arbitrum', active: effectiveSelectedChain === 'arbitrum', disabled: true },
    // { name: 'XRPL', icon: '/chain-icons/xrpl.webp', chainId: 'xrpl', active: effectiveSelectedChain === 'xrpl', disabled: true },
    // { name: 'TON', icon: '/chain-icons/ton.webp', chainId: 'ton', active: effectiveSelectedChain === 'ton', disabled: true },
  ];

  const socialIcons = [
    { Icon: FaXTwitter, label: 'X (Twitter)', href: '#' },
    { Icon: FaTelegram, label: 'Telegram', href: '#' },
    { Icon: FaDiscord, label: 'Discord', href: '#' },
  ];

  // Collapsed socials toggle state
  const [showSocials, setShowSocials] = React.useState(false);

  return (
    <Box
      position="fixed"
      left={0}
      top={0}
      height="100vh"
      width={isCollapsed ? "60px" : "220px"}
      zIndex={50}
      bg="blue.975"
      borderRight="1px solid"
      borderColor="whiteAlpha.200"
      display={{ base: 'none', md: 'flex' }}
      flexDirection="column"
      overflow="hidden"
      fontFamily="Dex"
      color="white"
      transform={showSidebar ? 'translateX(0)' : 'translateX(-100%)'}
      transition="width 0.3s ease, transform 0.3s ease"
    >
      {/* Logo/Header */}
      <Box pt={3} pb={isCollapsed ? 10 : 2} px={isCollapsed ? 2 : 6} textAlign="center" position="relative">
        {!isCollapsed && (
          <Flex align="center" mb={2}>
            <Heading
              as="h1"
              size="sm"
              fontWeight="extrabold"
              textTransform="uppercase"
              letterSpacing="wider"
              color="white"
              fontFamily="Work Sans, sans-serif"
              paddingTop={1.5}
              paddingLeft={1.5}
            >
              DEXTRACKER
            </Heading>
          </Flex>
        )}

        {/* Collapse Toggle Button - Adjacent to header */}
        <IconButton
          position="absolute"
          top={3}
          right={isCollapsed ? "50%" : 0.5}
          transform={isCollapsed ? "translateX(50%)" : "none"}
          size="xs"
          variant="ghost"
          aria-label="Toggle sidebar"
          onClick={() => setIsCollapsed(!isCollapsed)}
          bg="transparent"
          color="whiteAlpha.600"
          _hover={{
            bg: 'whiteAlpha.100',
            color: 'white'
          }}
          _active={{
            bg: 'whiteAlpha.200'
          }}
          borderRadius="md"
          transition="all 0.2s ease"
        >
          <ChevronLeft
            size={14}
            style={{
              transform: isCollapsed ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease"
            }}
          />
        </IconButton>
      </Box>

      {/* Menu Items - Scrollable */}
      <Box flex={1} overflowY="auto" overflowX="hidden" px={2} pt={isCollapsed ? 0 : 4} css={{
        '&::-webkit-scrollbar': {
          width: '4px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(255, 255, 255, 0.2)',
        },
      }}>
        <VStack gap={1} align="stretch" px={isCollapsed ? 0 : 1}>
          {menuItems.map((item, index) => (
            <Button
              key={index}
              variant="ghost"
              justifyContent={isCollapsed ? "center" : "flex-start"}
              px={isCollapsed ? 2 : 3}
              py={2.5}
              height="36px"
              borderRadius="lg"
              bg={item.active ? 'whiteAlpha.200' : 'transparent'}
              color={item.active ? 'white' : 'whiteAlpha.700'}
              border={item.id === 'search' && !isCollapsed ? '1px solid' : 'none'}
              borderColor={item.id === 'search' && !isCollapsed ? 'whiteAlpha.200' : 'transparent'}

              position="relative"
              _hover={{
                bg: item.active ? 'whiteAlpha.250' : 'whiteAlpha.100',
                color: 'white',
              }}
              transition="all 0.2s ease"
              title={isCollapsed ? item.label : undefined}
              onClick={() => handleMenuItemClick(item.id)}
            >
              <HStack gap={2.5} width="full" justify={isCollapsed ? "center" : "flex-start"}>
                <Box position="relative">
                  {item.icon}
                  {item.id === 'alerts' && user?.alerts?.filter(a => a.status === 'active').length > 0 && (
                    <Box
                      position="absolute"
                      top="-4px"
                      right="-4px"
                      w="8px"
                      h="8px"
                      bg="green.400"
                      borderRadius="full"
                      border="1.5px solid"
                      borderColor="blue.975"
                    />
                  )}
                </Box>
                {!isCollapsed && (
                  <HStack spacing={2} flex={1} justify="space-between">
                    <HStack spacing={2}>
                      <Text fontSize="sm" fontWeight="medium" letterSpacing="wide" fontFamily="Dex">
                        {item.label}
                      </Text>
                      {item.id === 'alerts' && user?.alerts?.filter(a => a.status === 'active').length > 0 && (
                        <Box
                          bg="green.400"
                          color="white"
                          fontSize="10px"
                          fontWeight="700"
                          px={1.5}
                          py={0.5}
                          borderRadius="full"
                          minW="16px"
                          textAlign="center"
                        >
                          {user.alerts.filter(a => a.status === 'active').length}
                        </Box>
                      )}
                    </HStack>
                    {item.id === 'search' && (
                      <HStack spacing={0.5}>
                        <Text fontSize="9px" color="whiteAlpha.500" fontWeight="medium" bg="whiteAlpha.100" px={1} py={0.5} borderRadius="sm">
                          Ctrl
                        </Text>
                        <Text fontSize="9px" color="whiteAlpha.500" fontWeight="medium" bg="whiteAlpha.100" px={1} py={0.5} borderRadius="sm">
                          K
                        </Text>
                      </HStack>
                    )}
                  </HStack>
                )}
              </HStack>
              {item.active && !isCollapsed && (
                <Box
                  position="absolute"
                  right={0}
                  top="50%"
                  transform="translateY(-50%)"
                  width="3px"
                  height="22px"
                  bg="accent.500"
                  borderRadius="full"
                />
              )}
            </Button>
          ))}
        </VStack>
      </Box>

      {/* Separator after Advertise */}
      {!isCollapsed && (
        <Box mx={2} mb={2}>
          <Separator
            bg="rgba(255, 255, 255, 0.1)"
            height="1px"
          />
        </Box>
      )}

      {/* Chain List */}
      <Box px={2}>
        <VStack gap={1} align="center" pb={2}>
          {chains.map((chain, index) => (
            <Button
              key={index}
              variant="ghost"
              justifyContent={isCollapsed ? "center" : "flex-start"}
              px={isCollapsed ? 2 : 3}
              py={2.5}
              height="36px"
              width={isCollapsed ? "auto" : "168px"}
              borderRadius="lg"
              bg="linear-gradient(0deg, rgba(4, 7, 20, 0.12), rgba(4, 7, 20, 0.12))"
              border="1px solid rgba(194, 242, 255, 0.12)"
              boxShadow="0px 2px 2px rgba(0, 0, 0, 0.15), 0px 4px 12px -4px rgba(24, 39, 75, 0.08)"
              backdropFilter="blur(20px)"
              transition="all 0.2s ease"
              title={chain.name}
              isDisabled={chain.disabled}
              onClick={() => {
                if (!chain.disabled) {
                  setSelectedChain(chain.chainId);
                  if (chain.chainId === 'sui') {
                    router.push('/sui');
                  } else if (chain.chainId === 'solana') {
                    router.push('/solana');
                  } else {
                    router.push('/');
                  }
                }
              }}
            >
              <HStack gap={2.5} width="full" align="center" justify={isCollapsed ? "center" : "flex-start"}>
                <Box
                  width="16px"
                  height="16px"
                  flexShrink={0}
                  position="relative"
                >
                  <Image
                    src={chain.icon}
                    alt={chain.name}
                    width={16}
                    height={16}
                    style={{ objectFit: 'contain' }}
                  />
                  {isCollapsed && (
                    <Box
                      position="absolute"
                      top="-2px"
                      right="-2px"
                      width={2}
                      height={2}
                      borderRadius="full"
                      bg={chain.disabled ? "gray.500" : "green.400"}
                      boxShadow={chain.disabled ? "0 0 0 1px var(--chakra-colors-gray-500)" : "0 0 0 1px var(--chakra-colors-green-400)"}
                    />
                  )}
                </Box>
                {!isCollapsed && (
                  <>
                    <Text
                      fontFamily="Dex"
                      fontWeight="500"
                      fontSize="sm"
                      lineHeight="20px"
                      color="#FFFFFF"
                      flex={1}
                      textAlign="left"
                    >
                      {chain.name}
                    </Text>
                    <Box
                      width={1.5}
                      height={1.5}
                      borderRadius="full"
                      bg={chain.disabled ? "gray.500" : "green.400"}
                      boxShadow={chain.disabled ? "0 0 0 1px var(--chakra-colors-gray-500)" : "0 0 0 1px var(--chakra-colors-green-400)"}
                      flexShrink={0}
                    />
                  </>
                )}
              </HStack>
            </Button>
          ))}
        </VStack>
      </Box>

      {/* Profile Section */}
      <Box px={isCollapsed ? 2 : 4} pb={2} pt={2} bg="blue.975" borderTop="1px solid" borderColor="whiteAlpha.100" display="flex" justifyContent="center">
        {isCollapsed ? (
          <IconButton
            aria-label={isConnected ? "Disconnect" : "Connect Wallet"}
            size="xs"
            variant="outline"
            borderRadius="lg"
            bg="whiteAlpha.100"
            borderColor="whiteAlpha.200"
            color={isConnected ? "green.400" : "whiteAlpha.700"}
            _hover={{
              bg: 'whiteAlpha.200',
              color: 'white',
              borderColor: 'whiteAlpha.300',
            }}
            transition="all 0.2s ease"
            onClick={isConnected ? () => disconnect() : openConnectModal}
            px={2}
            title={isConnected ? `${address?.slice(0, 6)}...${address?.slice(-4)}` : "Connect Wallet"}
          >
            <User size={14} />
          </IconButton>
        ) : (
          <HStack justify="center" align="center" width="full">
            <Button
              size="xs"
              variant="outline"
              borderRadius="lg"
              bg="whiteAlpha.100"
              borderColor="whiteAlpha.200"
              color={isConnected ? "green.700" : "whiteAlpha.700"}
              _hover={{
                bg: 'whiteAlpha.200',
                color: 'white',
                borderColor: 'whiteAlpha.300',
              }}
              transition="all 0.2s ease"
              onClick={isConnected ? () => disconnect() : openConnectModal}
              leftIcon={<WalletMinimal size={12} />}
              px={3}
              width="140px"
            >
              {isConnected ? `${address?.slice(0, 4)}...${address?.slice(-3)}` : "Sign in"}
            </Button>
          </HStack>
        )}
      </Box>

      {/* Socials */}
      <Box px={isCollapsed ? 2 : 4} pb={2} pt={2} bg="blue.975" borderTop={!isCollapsed ? "1px solid" : "none"} borderColor="whiteAlpha.100" position="relative">
        {isCollapsed ? (
          <Box display="flex" flexDirection="column" alignItems="center" position="relative">
            {showSocials && (
              <Box
                position="absolute"
                bottom="36px"
                left="50%"
                style={{ transform: 'translateX(-50%)' }}
                zIndex={10}
                display="flex"
                flexDirection="column"
                alignItems="center"
                gap={2}
                bg="black"
                borderRadius="lg"
                border="1px solid"
                borderColor="whiteAlpha.300"
                boxShadow="0 4px 16px 0 rgba(0,0,0,0.18)"
                px={2}
                py={2}
              >
                {socialIcons.map((social, idx) => (
                  <IconButton
                    key={idx}
                    aria-label={social.label}
                    size="xs"
                    variant="outline"
                    borderRadius="lg"
                    bg="whiteAlpha.100"
                    borderColor="whiteAlpha.200"
                    color="whiteAlpha.700"
                    _hover={{
                      bg: 'whiteAlpha.200',
                      color: 'white',
                      borderColor: 'whiteAlpha.300',
                    }}
                    transition="all 0.2s ease"
                    onClick={() => window.open(social.href, '_blank')}
                    mb={1}
                  >
                    <social.Icon size={14} />
                  </IconButton>
                ))}
              </Box>
            )}
            <IconButton
              aria-label={showSocials ? "Hide Socials" : "Show Socials"}
              size="xs"
              variant="outline"
              borderRadius="lg"
              bg="whiteAlpha.100"
              borderColor="whiteAlpha.200"
              color="whiteAlpha.700"
              _hover={{
                bg: 'whiteAlpha.200',
                color: 'white',
                borderColor: 'whiteAlpha.300',
              }}
              transition="all 0.2s ease"
              onClick={() => setShowSocials(v => !v)}
              mt={showSocials ? 2 : 0}
            >
              <ChevronUp size={14} style={{ transform: showSocials ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
            </IconButton>
          </Box>
        ) : (
          <HStack justify="center" gap={3} width="full">
            {socialIcons.map((social, idx) => (
              <IconButton
                key={idx}
                aria-label={social.label}
                size="xs"
                variant="outline"
                borderRadius="lg"
                bg="whiteAlpha.100"
                borderColor="whiteAlpha.200"
                color="whiteAlpha.700"
                _hover={{
                  bg: 'whiteAlpha.200',
                  color: 'white',
                  borderColor: 'whiteAlpha.300',
                }}
                transition="all 0.2s ease"
                onClick={() => window.open(social.href, '_blank')}
              >
                <social.Icon size={14} />
              </IconButton>
            ))}
          </HStack>
        )}
      </Box>
    </Box>
  )
}

export default Sidebar
