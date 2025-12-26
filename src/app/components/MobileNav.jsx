'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useDisconnect } from 'wagmi'
import {
  Box,
  HStack,
  VStack,
  Text,
  Image,
  Button,
  IconButton,
  Grid,
  Input,
  Stack,
  Heading,
  Flex,
} from '@chakra-ui/react'
import { Menu, Search, Star, Bell, LayoutGrid, TreePalm, ArrowUpDown, WalletMinimal, Eye, X, Code2, LogOut } from 'lucide-react'
import { FaXTwitter, FaTelegram, FaDiscord } from 'react-icons/fa6'
import { useUser } from '@/contexts/UserContext'
import { useSidebar } from '@/contexts/SidebarContext'
import {
  DrawerRoot,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerBackdrop,
} from '@/components/ui/drawer'
import SearchModal from './SearchModal'

const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const { user } = useUser()
  const { setSelectedChain } = useSidebar()
  const { disconnect } = useDisconnect()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')

  const onOpen = () => setIsOpen(true)
  const onClose = () => setIsOpen(false)

  const chains = [
    { id: 'sui', name: 'Sui', icon: '/chain-icons/sui.svg', chainId: 'sui', live: true },
    { id: 'solana', name: 'Solana', icon: '/chain-icons/solana.svg', chainId: 'solana', live: true },
    { id: 'ethereum', name: 'Ethereum', icon: '/chain-icons/ethereum.svg', chainId: 'ethereum', live: false },
    { id: 'base', name: 'Base', icon: '/chain-icons/base.svg', chainId: 'base', live: false },
    { id: 'bsc', name: 'BSC', icon: '/chain-icons/bsc.svg', chainId: 'bsc', live: false },
    { id: 'abstract', name: 'Abstract', icon: '/chain-icons/abstract.webp', chainId: 'abstract', live: false },
    { id: 'pulsechain', name: 'Pulse Chain', icon: '/chain-icons/pulsechain.webp', chainId: 'pulsechain', live: false },
    { id: 'polygon', name: 'Polygon', icon: '/chain-icons/polygon.svg', chainId: 'polygon', live: false },
    { id: 'avalanche', name: 'Avalanche', icon: '/chain-icons/avalanche.svg', chainId: 'avalanche', live: false },
    { id: 'arbitrum', name: 'Arbitrum', icon: '/chain-icons/arbitrum.svg', chainId: 'arbitrum', live: false },
  ]

  const menuItems = [
    { id: 'watchlist', icon: Star, label: 'Watchlist', path: '/watchlist' },
    { id: 'alerts', icon: Bell, label: 'Alerts', path: '/' },
    { id: 'multicharts', icon: LayoutGrid, label: 'Multicharts', path: '/multicharts' },
    { id: 'new-pairs', icon: TreePalm, label: 'New Pairs', path: '/?view=new' },
    { id: 'gainers-losers', icon: ArrowUpDown, label: 'Gainers & Losers', path: '/?view=gainers' },
    { id: 'portfolio', icon: WalletMinimal, label: 'Portfolio', path: '/portfolio' },
    { id: 'advertise', icon: Eye, label: 'Advertise', path: '/advertise' },
    { id: 'api', icon: Code2, label: 'API', path: '/api' },
  ]

  const socialIcons = [
    { Icon: FaXTwitter, label: 'X (Twitter)', href: '#' },
    { Icon: FaTelegram, label: 'Telegram', href: '#' },
    { Icon: FaDiscord, label: 'Discord', href: '#' },
  ]

  const handleChainClick = (chain) => {
    setSelectedChain(chain.chainId)
    if (chain.chainId === 'sui') {
      router.push('/sui')
    } else if (chain.chainId === 'solana') {
      router.push('/solana')
    } else {
      router.push('/')
    }
    onClose()
  }

  const handleMenuClick = (path) => {
    router.push(path)
    onClose()
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <Box
        display={{ base: 'flex', md: 'none' }}
        position="fixed"
        top={0}
        left={0}
        right={0}
        h="60px"
        bg="rgba(10,10,10,1)"
        borderBottom="1px solid"
        borderColor="whiteAlpha.200"
        alignItems="center"
        justifyContent="space-between"
        px={4}
        zIndex={100}
      >
        {/* Logo */}
        <Heading
          as="h1"
          size="sm"
          fontWeight="extrabold"
          textTransform="uppercase"
          letterSpacing="wider"
          color="white"
          fontFamily="Work Sans, sans-serif"
        >
          DEXTRACKER
        </Heading>

        {/* Explore Button */}
        <Button
          size="sm"
          bg="transparent"
          color="whiteAlpha.700"
          _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
          onClick={onOpen}
          fontFamily="Dex"
          fontWeight="600"
          fontSize="12px"
          px={3}
        >
          <HStack spacing={2}>
            <Menu size={16} />
            <Text>EXPLORE</Text>
          </HStack>
        </Button>
      </Box>

      {/* Explore Drawer */}
      <DrawerRoot open={isOpen} onOpenChange={(e) => setIsOpen(e.open)} placement="end" size="full">
        <DrawerBackdrop bg="blackAlpha.700" backdropFilter="blur(4px)" />
        <DrawerContent bg="rgba(10,10,10,1)" css={{ backgroundColor: 'rgba(10,10,10,1) !important' }}>
          <DrawerHeader
            borderBottomWidth="1px"
            borderColor="whiteAlpha.200"
            p={4}
            bg="rgba(10,10,10,1)"
            css={{ backgroundColor: 'rgba(10,10,10,1) !important' }}
          >
            <HStack justify="space-between" w="100%">
              <Heading
                as="h1"
                size="sm"
                fontWeight="extrabold"
                textTransform="uppercase"
                letterSpacing="wider"
                color="white"
                fontFamily="Work Sans, sans-serif"
              >
                DEXTRACKER
              </Heading>
              <HStack spacing={3}>
                <IconButton
                  variant="ghost"
                  color="whiteAlpha.700"
                  _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                  onClick={onClose}
                  aria-label="Close"
                  size="sm"
                >
                  <X size={20} />
                </IconButton>
              </HStack>
            </HStack>
          </DrawerHeader>

          <DrawerBody
            p={4}
            bg="rgba(10,10,10,1)"
            css={{ backgroundColor: 'rgba(10,10,10,1) !important' }}
          >
            <VStack spacing={4} align="stretch">
              {/* Search Bar */}
              <Stack position="relative">
                <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" pointerEvents="none" zIndex={1}>
                  <Search size={18} color="#888" />
                </Box>
                <Input
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={() => setIsSearchModalOpen(true)}
                  readOnly
                  bg="whiteAlpha.100"
                  border="1px solid"
                  borderColor="whiteAlpha.200"
                  color="white"
                  pl={10}
                  h="40px"
                  borderRadius="lg"
                  _placeholder={{ color: 'gray.500' }}
                  _focus={{ borderColor: 'blue.500', outline: 'none' }}
                  cursor="pointer"
                  fontFamily="Dex"
                />
              </Stack>

              {/* User Info Section */}
              {user?.address ? (
                <HStack
                  bg="whiteAlpha.50"
                  border="1px solid"
                  borderColor="whiteAlpha.200"
                  borderRadius="lg"
                  p={3}
                  justify="space-between"
                  w="100%"
                >
                  <HStack spacing={2}>
                    <Box w="8px" h="8px" bg="green.400" borderRadius="full" />
                    <Text fontSize="14px" color="white" fontFamily="Dex" fontWeight="600">
                      {user.address.slice(0, 6)}...{user.address.slice(-4)}
                    </Text>
                  </HStack>
                  <IconButton
                    variant="ghost"
                    color="whiteAlpha.600"
                    _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                    onClick={() => disconnect()}
                    aria-label="Disconnect"
                    size="sm"
                  >
                    <LogOut size={18} />
                  </IconButton>
                </HStack>
              ) : (
                <ConnectButton.Custom>
                  {({ openConnectModal }) => (
                    <Button
                      onClick={openConnectModal}
                      bg="whiteAlpha.50"
                      color="white"
                      border="1px solid"
                      borderColor="whiteAlpha.200"
                      borderRadius="lg"
                      _hover={{ bg: 'whiteAlpha.100' }}
                      w="100%"
                      h="48px"
                      fontFamily="Dex"
                      fontWeight="600"
                      fontSize="14px"
                    >
                      <HStack spacing={2}>
                        <WalletMinimal size={18} />
                        <Text>Sign-in</Text>
                      </HStack>
                    </Button>
                  )}
                </ConnectButton.Custom>
              )}

              {/* Menu Items */}
              <Box>
                <Text fontSize="12px" color="whiteAlpha.500" mb={2} fontFamily="Dex" fontWeight="600" textTransform="uppercase" letterSpacing="wider">
                  Menu
                </Text>
                <Grid templateColumns="repeat(3, 1fr)" gap={2}>
                  {menuItems.map((item) => (
                    <Button
                      key={item.id}
                      size="md"
                      bg="whiteAlpha.50"
                      color="whiteAlpha.700"
                      _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                      onClick={() => handleMenuClick(item.path)}
                      fontFamily="Dex"
                      fontWeight="500"
                      fontSize="11px"
                      h="64px"
                      borderRadius="lg"
                      border="1px solid"
                      borderColor="whiteAlpha.200"
                      flexDirection="column"
                      gap={1}
                    >
                      <item.icon size={20} />
                      <Text>{item.label}</Text>
                    </Button>
                  ))}
                </Grid>
              </Box>

              {/* Chains */}
              <Box>
                <Text fontSize="12px" color="whiteAlpha.500" mb={2} fontFamily="Dex" fontWeight="600" textTransform="uppercase" letterSpacing="wider">
                  Chains
                </Text>
                <Grid templateColumns="repeat(3, 1fr)" gap={2}>
                  {chains.map((chain) => (
                    <Button
                      key={chain.id}
                      size="md"
                      bg="whiteAlpha.50"
                      color="whiteAlpha.700"
                      _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                      onClick={() => handleChainClick(chain)}
                      fontFamily="Dex"
                      fontWeight="500"
                      fontSize="11px"
                      h="64px"
                      borderRadius="lg"
                      border="1px solid"
                      borderColor="whiteAlpha.200"
                      flexDirection="column"
                      gap={1}
                      position="relative"
                    >
                      {chain.live && (
                        <Box
                          position="absolute"
                          top={2}
                          right={2}
                          w="6px"
                          h="6px"
                          bg="green.400"
                          borderRadius="full"
                        />
                      )}
                      <Image src={chain.icon} alt={chain.name} boxSize="24px" />
                      <Text>{chain.name}</Text>
                    </Button>
                  ))}
                </Grid>
              </Box>
            </VStack>
          </DrawerBody>

          {/* Footer with Social Icons */}
          <Box
            borderTop="1px solid"
            borderColor="whiteAlpha.200"
            p={4}
            bg="rgba(10,10,10,1)"
            css={{ backgroundColor: 'rgba(10,10,10,1) !important' }}
          >
            <HStack spacing={2} justify="center">
              <IconButton
                as="a"
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                bg="transparent"
                color="whiteAlpha.700"
                _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                size="lg"
                aria-label="Twitter"
              >
                <FaXTwitter size={20} />
              </IconButton>
              <IconButton
                as="a"
                href="https://telegram.org"
                target="_blank"
                rel="noopener noreferrer"
                bg="transparent"
                color="whiteAlpha.700"
                _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                size="lg"
                aria-label="Telegram"
              >
                <FaTelegram size={20} />
              </IconButton>
              <IconButton
                as="a"
                href="https://discord.com"
                target="_blank"
                rel="noopener noreferrer"
                bg="transparent"
                color="whiteAlpha.700"
                _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
                size="lg"
                aria-label="Discord"
              >
                <FaDiscord size={20} />
              </IconButton>
            </HStack>
          </Box>
        </DrawerContent>
      </DrawerRoot>

      {/* Search Modal - Appears above drawer */}
      <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />
    </>
  )
}

export default MobileNav
