'use client'
import { useState, useRef, useEffect } from 'react'
import { useUser } from '@/contexts/UserContext'
import { useAccount } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import CreateAlertModal from './CreateAlertModal'
import WatchlistDropdown from './WatchlistDropdown'
import BoostModal from './BoostModal'
import suiimage from '../../../public/chain-icons/sui.svg'

import {
  Box,
  VStack,
  HStack,
  Text,
  Link,
  Image,
  Button,
  Input,
} from '@chakra-ui/react'
import {
  ExternalLink,
  Copy,
  Check,
  ChevronUp,
  ChevronDown,
  Zap,
  Star,
  Bell,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  AlertCircle,
  Flag,
  Flame,
  Rocket,
  TrendingUp,
} from 'lucide-react'
import { formatPrice, formatNumber, getTimeAgo } from '@/utils/formatters'


const TokenSidebar = ({ pairData, chainId }) => {
  const { user, addToWatchlist, removeFromWatchlist, isInWatchlist } = useUser()
  const { isConnected, address } = useAccount()
  const { openConnectModal } = useConnectModal()
  const [showAlertModal, setShowAlertModal] = useState(false)
  const [showBoostModal, setShowBoostModal] = useState(false)
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false)
  const [isAuditExpanded, setIsAuditExpanded] = useState(false)
  const [swapped, setSwapped] = useState(false)
  const [selectedCurrency, setSelectedCurrency] = useState('USD') // USD or native token (SUI/SOL)
  const [copiedItems, setCopiedItems] = useState({}) // Track which items are copied
  const [boostStats, setBoostStats] = useState({
    rocket: 718,
    flame: 188,
    trending: 3,
    flag: 25
  })
  const [votedButton, setVotedButton] = useState(null) // Track which single button this wallet voted for THIS COIN
  const watchlistButtonRef = useRef(null)

  // Get unique identifier for this coin/pair
  const coinId = pairData?.pairAddress || pairData?.baseTokenAddress || 'unknown'

  // Load boost stats and votes from localStorage on mount
  useEffect(() => {
    // Load stats for this specific coin
    const savedStats = localStorage.getItem(`boostStats_${coinId}`)

    if (savedStats) {
      try {
        setBoostStats(JSON.parse(savedStats))
      } catch (e) {
        console.error('Error loading boost stats:', e)
      }
    } else {
      // Initialize with default values if no stats exist for this coin
      setBoostStats({
        rocket: 718,
        flame: 188,
        trending: 3,
        flag: 25
      })
    }

    // Load votes for this specific coin and wallet
    if (address) {
      const savedVotes = localStorage.getItem(`boostVotes_${coinId}`)
      if (savedVotes) {
        try {
          const coinVotes = JSON.parse(savedVotes)
          setVotedButton(coinVotes[address?.toLowerCase()] || null)
        } catch (e) {
          console.error('Error loading votes:', e)
        }
      } else {
        setVotedButton(null)
      }
    }
  }, [address, coinId])

  // Handle boost button click with wallet validation - SINGLE VOTE PER COIN
  const handleBoostClick = (buttonType) => {
    if (!isConnected || !address) {
      openConnectModal?.()
      return
    }

    // Check if this wallet has already voted for ANY button on THIS COIN
    if (votedButton) {
      // Already voted for this coin, don't allow another vote
      return
    }

    // Increment the count for the selected button on THIS COIN
    const newStats = {
      ...boostStats,
      [buttonType]: boostStats[buttonType] + 1
    }
    setBoostStats(newStats)

    // Save to localStorage for this specific coin
    localStorage.setItem(`boostStats_${coinId}`, JSON.stringify(newStats))

    // Mark this wallet as having voted for this specific button on THIS COIN
    setVotedButton(buttonType)

    // Save vote to localStorage for this specific coin
    const savedVotes = localStorage.getItem(`boostVotes_${coinId}`)
    const coinVotes = savedVotes ? JSON.parse(savedVotes) : {}
    coinVotes[address.toLowerCase()] = buttonType
    localStorage.setItem(`boostVotes_${coinId}`, JSON.stringify(coinVotes))
  }

  // Generate stable dummy data
  const [dummyData] = useState(() => ({
    buys: Math.floor(Math.random() * 500 + 200),
    sells: Math.floor(Math.random() * 300 + 100),
    makers: Math.floor(Math.random() * 150 + 50),
    price: (Math.random() * 0.01).toFixed(8),
    priceChange5m: (Math.random() - 0.5) * 10,
    priceChange1h: (Math.random() - 0.5) * 15,
    priceChange6h: (Math.random() - 0.5) * 25,
    priceChange24h: (Math.random() - 0.5) * 40,
    liquidity: (Math.random() * 500000 + 100000).toFixed(2),
    mcap: (Math.random() * 2000000 + 500000).toFixed(2),
    volume: (Math.random() * 1000000 + 250000).toFixed(2),
    age: Math.floor(Math.random() * 48 + 1),
  }))

  if (!pairData) {
    return (
      <Box
        width="300px"
        bg="black"
        height="100vh"
        position="fixed"
        right={0}
        top={0}
        overflowY="auto"
        zIndex={49}
        fontFamily="Dex"
        borderLeft="1px solid"
        borderColor="whiteAlpha.200"
      >
        <Text color="white" p={4}>Loading token information...</Text>
      </Box>
    )
  }

  // Format numbers with K/M notation
  const formatCompactNumber = (num) => {
    if (num >= 1000000) {
      return `$${(num / 1000000).toFixed(2)}M`;
    } else if (num >= 1000) {
      return `$${(num / 1000).toFixed(2)}K`;
    }
    return `$${num.toFixed(2)}`;
  };

  // Always use dummy data for now since API returns 0 values
  const txns = { buys: dummyData.buys, sells: dummyData.sells };

  const makers = dummyData.makers;

  const priceNum = parseFloat(dummyData.price);

  const price = `$${priceNum.toFixed(8)}`;

  const priceChange5m = dummyData.priceChange5m;

  const priceChange1h = dummyData.priceChange1h;

  const priceChange6h = dummyData.priceChange6h;

  const priceChange24h = dummyData.priceChange24h;

  const liquidityNum = parseFloat(dummyData.liquidity);

  const liquidity = formatCompactNumber(liquidityNum);

  const mcapNum = parseFloat(dummyData.mcap);

  const mcap = formatCompactNumber(mcapNum);

  const volumeNum = parseFloat(dummyData.volume);

  const volume = formatCompactNumber(volumeNum);

  const age = `${dummyData.age}h`;

  const copyToClipboard = async (text, itemId) => {
    try {
      await navigator.clipboard.writeText(text)
      // Mark item as copied
      setCopiedItems(prev => ({ ...prev, [itemId]: true }))
      // Reset after 10 seconds
      setTimeout(() => {
        setCopiedItems(prev => ({ ...prev, [itemId]: false }))
      }, 2000)
      // console.log('Copied to clipboard:', text)
    } catch (err) {
      console.error('Failed to copy text: ', err)
      // Fallback method for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      try {
        document.execCommand('copy')
        // Mark item as copied
        setCopiedItems(prev => ({ ...prev, [itemId]: true }))
        // Reset after 10 seconds
        setTimeout(() => {
          setCopiedItems(prev => ({ ...prev, [itemId]: false }))
        }, 2000)
        // console.log('Copied to clipboard (fallback):', text)
      } catch (fallbackErr) {
        console.error('Fallback copy failed: ', fallbackErr)
      }
      document.body.removeChild(textArea)
    }
  }

  const priceChangeColor = (change) => {
    if (change > 0) return 'green.500'
    if (change < 0) return 'red.500'
    return 'gray.600'
  }

  const priceChangePrefix = (change) => {
    return change > 0 ? '+' : ''
  }

  const [tokenAmount, setTokenAmount] = useState('1');
  const [usdAmount, setUsdAmount] = useState('');
  const [nativeAmount, setNativeAmount] = useState(''); // For SUI/SOL

  // Get native token symbol based on chainId
  const nativeSymbol = chainId?.toUpperCase() === 'SOLANA' ? 'SOL' : chainId?.toUpperCase() === 'SUI' ? 'SUI' : 'SUI';
  const nativePrice = chainId?.toUpperCase() === 'SOLANA' ? 145.32 : 3.78; // Dummy SOL/SUI prices

  // Initialize amounts when price changes
  useEffect(() => {
    if (price && price !== 'N/A') {
      const priceNum = typeof price === 'number' ? price : parseFloat(price);
      if (!isNaN(priceNum)) {
        const amount = parseFloat(tokenAmount || '1');
        if (!isNaN(amount)) {
          setUsdAmount((amount * priceNum).toFixed(6));
          setNativeAmount((amount * priceNum / nativePrice).toFixed(6));
        }
      }
    }
  }, [price, tokenAmount]);

  // Calculate conversions based on current price
  const handleTokenAmountChange = (value) => {
    setTokenAmount(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && price !== 'N/A') {
      const priceNum = typeof price === 'number' ? price : parseFloat(price);
      if (!isNaN(priceNum)) {
        setUsdAmount((numValue * priceNum).toFixed(6));
        setNativeAmount((numValue * priceNum / nativePrice).toFixed(6));
      }
    } else {
      setUsdAmount('');
      setNativeAmount('');
    }
  };

  const handleUsdAmountChange = (value) => {
    setUsdAmount(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && price !== 'N/A') {
      const priceNum = typeof price === 'number' ? price : parseFloat(price);
      if (!isNaN(priceNum) && priceNum > 0) {
        setTokenAmount((numValue / priceNum).toFixed(6));
        setNativeAmount((numValue / nativePrice).toFixed(6));
      }
    } else {
      setTokenAmount('');
      setNativeAmount('');
    }
  };

  const handleNativeAmountChange = (value) => {
    setNativeAmount(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      const usdVal = numValue * nativePrice;
      setUsdAmount(usdVal.toFixed(6));

      if (price !== 'N/A') {
        const priceNum = typeof price === 'number' ? price : parseFloat(price);
        if (!isNaN(priceNum) && priceNum > 0) {
          setTokenAmount((usdVal / priceNum).toFixed(6));
        }
      }
    } else {
      setTokenAmount('');
      setUsdAmount('');
    }
  };

  // Check if this pair is in watchlist
  const inWatchlist = isInWatchlist(pairData.pairAddress)

  // Handle watchlist toggle
  const handleWatchlistClick = async () => {
    if (!isConnected) {
      openConnectModal?.()
      return
    }
    setIsWatchlistOpen(!isWatchlistOpen)
  }

  // Handle alerts button
  const handleAlertsClick = () => {
    if (!isConnected) {
      openConnectModal?.()
      return
    }
    setShowAlertModal(true)
  }

  return (
    <Box
      width={{ base: '100%', md: '300px' }}
      maxWidth={{ base: '100%', md: '300px' }}
      bg="rgba(10,10,10,1)"
      height={{ base: '100%', md: '100vh' }}
      position={{ base: 'static', md: 'fixed' }}
      right={{ base: 'auto', md: 0 }}
      top={{ base: 'auto', md: 0 }}
      overflowY={{ base: 'auto', md: 'auto' }}
      overflowX="hidden"
      zIndex={49}
      fontFamily="Dex"
      borderLeft={{ base: 'none', md: '1px solid' }}
      borderColor={{ base: 'transparent', md: 'whiteAlpha.200' }}
      mx={0}
      px={{ base: 2, md: 0 }}
      pb={{ base: '100px', md: 0 }}
      pr={{ base: 2, md: 2 }}
      css={{
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'rgba(255, 255, 255, 0.05)',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(255, 255, 255, 0.3)',
        },
      }}
    >

      {/* Token Pair Info */}
      <Box bg="rgba(10,10,10,1)" p={2} borderBottom="1px solid" borderColor="whiteAlpha.100">
        <VStack spacing={1} align="center">
          <HStack spacing={2} align="center">
            <HStack spacing={1}>
              <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                {(pairData.quoteToken && pairData.quoteToken.symbol) || (pairData.baseToken && pairData.baseToken.symbol) || (pairData.token && pairData.token.symbol) || 'TKN'}
              </Text>
              <Box
                opacity={0.6}
                cursor="pointer"
                _hover={{ opacity: 1 }}
                onClick={() => copyToClipboard((pairData.quoteToken && pairData.quoteToken.symbol) || (pairData.baseToken && pairData.baseToken.symbol) || (pairData.token && pairData.token.symbol) || 'TKN', 'tokenSymbol')}
              >
                {copiedItems['tokenSymbol'] ? <Check size={12} color="#10b981" /> : <Copy size={12} color="white" />}
              </Box>
            </HStack>
            <Text fontSize="12px" fontWeight="500" color="white" fontFamily="Dex">/</Text>
            <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
              {pairData.pairSuffix || (chainId?.toLowerCase() === 'solana' ? 'SOL' : 'SUI')}
            </Text>
            <Text fontSize="12px" fontWeight="500" color="white" fontFamily="Dex">
              #{Math.floor(Math.random() * 100)}
            </Text>
          </HStack>
          <HStack spacing={2} align="center">
            <HStack spacing={1}>
              <Image
                src={chainId?.toLowerCase() === 'solana' ? '/chain-icons/solana.svg' : '/chain-icons/sui.svg'}
                width="12px"
                height="12px"
                opacity={0.6}
              />
              <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                {chainId?.toLowerCase() === 'solana' ? 'Solana' : 'Sui'}
              </Text>
            </HStack>
            <Text fontSize="12px" fontWeight="500" color="white" fontFamily="Dex">/</Text>
            <HStack spacing={1}>
              <Image
                src={pairData.dexIcon || (chainId?.toLowerCase() === 'solana' ? '/dex-icons/raydium.webp' : '/dex-icons/cetus.svg')}
                width="12px"
                height="12px"
              />
              <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                {pairData.dexId || (chainId?.toLowerCase() === 'solana' ? 'Raydium' : 'Cetus')}
              </Text>
            </HStack>
          </HStack>
        </VStack>
      </Box>

      {/* Header Section with Image */}
      <Box
        bg="blue.975"
        p={3}
        textAlign="center"
        borderBottom="1px solid"
        borderColor="whiteAlpha.100"
        minHeight={{ base: '120px', md: '80px' }}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Box
          mx="auto"
          w="100%"
          h={{ base: '120px', md: '80px' }}
          minH={{ base: '120px', md: '80px' }}
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
        >
          <Image
            src="/banner/header.webp"
            w="100%"
            h="100%"
            minH={{ base: '120px', md: '80px' }}
            alt="Official Memescot Header"
            objectFit="cover"
            borderRadius="6px"
            transition="transform 0.3s cubic-bezier(.4,0,.2,1)"
            _hover={{ transform: 'scale(1.08)' }}
          />
        </Box>
      </Box>

      {/* Main Content */}
      <VStack spacing={4} p={3} pr={{ base: 3, md: 2 }}>
        {/* Token Info Section */}
        <Box w="100%" bg="gray.900" borderRadius="8px" p={2}>
          <HStack justify="space-between" align="center" mb={3}>
            <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
              TOKEN INFO
            </Text>
            <ChevronUp size={16} color="white" style={{ transform: 'rotate(180deg)' }} />
          </HStack>

          <VStack spacing={3}>
            {/* Price Section */}
            <HStack spacing={1} w="100%">
              <Box bg="gray.800" borderRadius="8px" p={2} flex="1">
                <VStack spacing={1}>
                  <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                    PRICE(USD)
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                    {price}
                  </Text>
                </VStack>
              </Box>
              <Box bg="gray.800" borderRadius="8px" p={2} flex="1">
                <VStack spacing={1}>
                  <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                    PRICE
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                    {(priceNum / nativePrice).toFixed(8)} {(pairData.pairSuffix) || 'SUI'}
                  </Text>
                </VStack>
              </Box>
            </HStack>

            {/* Metrics Grid */}
            <HStack spacing={1} w="100%">
              <Box bg="gray.800" borderRadius="8px" p={2} flex="1" minW="0">
                <VStack spacing={1}>
                  <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex" textAlign="center" w="100%">
                    LIQUIDITY
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex" textAlign="center" w="100%" noOfLines={1}>
                    {liquidity}
                  </Text>
                </VStack>
              </Box>
              <Box bg="gray.800" borderRadius="8px" p={2} flex="1" minW="0">
                <VStack spacing={1}>
                  <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex" textAlign="center" w="100%">
                    FDV
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex" textAlign="center" w="100%" noOfLines={1}>
                    {mcap}
                  </Text>
                </VStack>
              </Box>
              <Box bg="gray.800" borderRadius="8px" p={2} flex="1" minW="0">
                <VStack spacing={1}>
                  <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex" textAlign="center" w="100%">
                    MKT CAP
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex" textAlign="center" w="100%" noOfLines={1}>
                    {mcap}
                  </Text>
                </VStack>
              </Box>
            </HStack>

            {/* Price Changes */}
            <HStack spacing={1} w="100%">
              {[
                { period: '5M', change: priceChange5m },
                { period: '1H', change: priceChange1h },
                { period: '6H', change: priceChange6h },
                { period: '24H', change: priceChange24h },
              ].map((item, index) => (
                <Box key={index} bg="gray.800" borderRadius="8px" p={2} flex="1" minW="0">
                  <VStack spacing={1}>
                    <Text fontSize="11px" fontWeight="500" color="gray.400" textAlign="center" fontFamily="Dex">
                      {item.period}
                    </Text>
                    <Text
                      fontSize="11px"
                      fontWeight="600"
                      color={priceChangeColor(item.change)}
                      textAlign="center"
                      fontFamily="Dex"
                      whiteSpace="nowrap"
                    >
                      {priceChangePrefix(item.change)}{item.change.toFixed(2)}%
                    </Text>
                  </VStack>
                </Box>
              ))}
            </HStack>

            {/* Trading Stats */}
            <HStack spacing={1} w="100%" align="start">
              <VStack spacing={1} flex="none" w="70px">
                <Box bg="gray.800" borderRadius="8px" p={2} h="62px" w="100%">
                  <VStack spacing={1}>
                    <Text fontSize="11px" fontWeight="500" color="gray.400" textAlign="center" fontFamily="Dex">
                      TXNS
                    </Text>
                    <Text fontSize="11px" fontWeight="600" color="white" textAlign="center" fontFamily="Dex">
                      {formatNumber((txns.buys || 0) + (txns.sells || 0))}
                    </Text>
                  </VStack>
                </Box>
                <Box bg="gray.800" borderRadius="8px" p={2} h="62px" w="100%">
                  <VStack spacing={1}>
                    <Text fontSize="11px" fontWeight="500" color="gray.400" textAlign="center" fontFamily="Dex">
                      VOLUME
                    </Text>
                    <Text fontSize="10px" fontWeight="600" color="white" textAlign="center" fontFamily="Dex" noOfLines={1}>
                      {volume}
                    </Text>
                  </VStack>
                </Box>
                <Box bg="gray.800" borderRadius="8px" p={2} h="62px" w="100%">
                  <VStack spacing={1}>
                    <Text fontSize="11px" fontWeight="500" color="gray.400" textAlign="center" fontFamily="Dex">
                      MAKERS
                    </Text>
                    <Text fontSize="11px" fontWeight="600" color="white" textAlign="center" fontFamily="Dex">
                      {makers}
                    </Text>
                  </VStack>
                </Box>
              </VStack>

              <VStack spacing={1} flex="1">
                <Box bg="gray.800" borderRadius="8px" p={2} w="100%">
                  <HStack justify="space-between" align="start" w="100%">
                    <VStack spacing={1} align="start" w="50%" minW={0} overflow="hidden">
                      <Text fontSize="12px" fontWeight="500" color="gray.400" w="100%" textAlign="center" noOfLines={1} maxW="100%">
                        BUYS
                      </Text>
                      <Text fontSize="11px" fontWeight="600" color="green.400" w="100%" textAlign="center" noOfLines={1} maxW="100%" minW={0} overflow="hidden">
                        {txns.buys || 0}
                      </Text>
                    </VStack>
                    <VStack spacing={1} align="end" w="50%" minW={0} overflow="hidden">
                      <Text fontSize="12px" fontWeight="500" color="gray.400" w="100%" textAlign="center" noOfLines={1} maxW="100%">
                        SELLS
                      </Text>
                      <Text fontSize="11px" fontWeight="600" color="red.400" w="100%" textAlign="center" noOfLines={1} maxW="100%" minW={0} overflow="hidden">
                        {txns.sells || 0}
                      </Text>
                    </VStack>
                  </HStack>
                  <Box mt={2}>
                    <HStack spacing={1}>
                      <Box h="3px" bg="green.500" flex="3" />
                      <Box h="3px" bg="red.500" flex="2" />
                    </HStack>
                  </Box>
                </Box>

                <Box bg="gray.800" borderRadius="8px" p={2} w="100%">
                  <HStack justify="space-between" align="start" w="100%">
                    <VStack spacing={1} align="start" w="50%" minW={0} overflow="hidden">
                      <Text fontSize="12px" fontWeight="500" color="gray.400" w="100%" textAlign="center" noOfLines={1} maxW="100%">
                        BUY VOL
                      </Text>
                      <Text fontSize="11px" fontWeight="600" color="green.400" w="100%" textAlign="center" noOfLines={1} maxW="100%" minW={0} overflow="hidden">
                        ${(volumeNum * 0.6).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Text>
                    </VStack>
                    <VStack spacing={1} align="end" w="50%" minW={0} overflow="hidden">
                      <Text fontSize="12px" fontWeight="500" color="gray.400" w="100%" textAlign="center" noOfLines={1} maxW="100%">
                        SELL VOL
                      </Text>
                      <Text fontSize="11px" fontWeight="600" color="red.400" w="100%" textAlign="center" noOfLines={1} maxW="100%" minW={0} overflow="hidden">
                        ${(volumeNum * 0.4).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Text>
                    </VStack>
                  </HStack>
                  <Box mt={2}>
                    <HStack spacing={1}>
                      <Box h="3px" bg="green.500" flex="2.4" />
                      <Box h="3px" bg="red.500" flex="2.6" />
                    </HStack>
                  </Box>
                </Box>

                <Box bg="gray.800" borderRadius="8px" p={2} w="100%">
                  <HStack justify="space-between" align="start" w="100%">
                    <VStack spacing={1} align="start" w="50%" minW={0} overflow="hidden">
                      <Text fontSize="12px" fontWeight="500" color="gray.400" w="100%" textAlign="center" noOfLines={1} maxW="100%">
                        BUYERS
                      </Text>
                      <Text fontSize="11px" fontWeight="600" color="green.400" w="100%" textAlign="center" noOfLines={1} maxW="100%" minW={0} overflow="hidden">
                        {Math.floor(makers * 0.8)}
                      </Text>
                    </VStack>
                    <VStack spacing={1} align="end" w="50%" minW={0} overflow="hidden">
                      <Text fontSize="12px" fontWeight="500" color="gray.400" w="100%" textAlign="center" noOfLines={1} maxW="100%">
                        SELLERS
                      </Text>
                      <Text fontSize="11px" fontWeight="600" color="red.400" w="100%" textAlign="center" noOfLines={1} maxW="100%" minW={0} overflow="hidden">
                        {Math.floor(makers * 0.3)}
                      </Text>
                    </VStack>
                  </HStack>
                  <Box mt={2}>
                    <HStack spacing={1}>
                      <Box h="3px" bg="green.500" flex="4" />
                      <Box h="3px" bg="red.500" flex="1" />
                    </HStack>
                  </Box>
                </Box>
              </VStack>
            </HStack>
          </VStack>
        </Box>

        {/* Action Buttons */}
        <VStack spacing={2} w="100%" pt={2} pb={2}>
          <HStack spacing={1} w="100%">
            <Box position="relative" flex="1">
              <Button
                ref={watchlistButtonRef}
                w="100%"
                size="sm"
                bg={inWatchlist ? "yellow.600" : "whiteAlpha.100"}
                color="white"
                fontSize="12px"
                fontWeight="600"
                fontFamily="Dex"
                _hover={{ bg: inWatchlist ? "yellow.500" : "whiteAlpha.200" }}
                borderRadius="lg"
                border="1px solid"
                borderColor={inWatchlist ? "yellow.500" : "whiteAlpha.200"}
                onClick={handleWatchlistClick}
              >
                <HStack spacing={1}>
                  <Star size={14} fill={inWatchlist ? "white" : "none"} />
                  <Text>{inWatchlist ? "In Watchlist" : "Watchlist"}</Text>
                </HStack>
              </Button>
              <WatchlistDropdown
                isOpen={isWatchlistOpen}
                onClose={() => setIsWatchlistOpen(false)}
                buttonRef={watchlistButtonRef}
                pairData={pairData}
                chainId={chainId}
              />
            </Box>
            <Button
              flex="1"
              size="sm"
              bg="whiteAlpha.100"
              color="white"
              fontSize="12px"
              fontWeight="600"
              fontFamily="Dex"
              _hover={{ bg: "whiteAlpha.200" }}
              borderRadius="lg"
              border="1px solid"
              borderColor="whiteAlpha.200"
              onClick={handleAlertsClick}
            >
              <HStack spacing={1}>
                <Bell size={14} />
                <Text>Alerts</Text>
              </HStack>
            </Button>
          </HStack>

          <HStack spacing={1} w="100%">
            <Button
              flex="1"
              size="sm"
              bg="green.600"
              color="white"
              fontSize="12px"
              fontWeight="600"
              fontFamily="Dex"
              leftIcon={<ArrowUp size={14} />}
              _hover={{ bg: "green.400" }}
              borderRadius="lg"
            >
              <HStack spacing={1}>
                <ArrowUp size={14} />
                <Text>Buy</Text>
              </HStack>
            </Button>
            <Button
              flex="1"
              size="sm"
              bg="red.600"
              color="white"
              fontSize="12px"
              fontWeight="600"
              fontFamily="Dex"
              leftIcon={<ArrowDown size={14} />}
              _hover={{ bg: "red.400" }}
              borderRadius="lg"
            >
              <HStack spacing={1}>
                <ArrowDown size={14} />
                <Text>Sell</Text>
              </HStack>
            </Button>
          </HStack>
        </VStack>
        {/* Pool Information */}
        <Box w="100%" bg="gray.900" borderRadius="8px" p={2}>
          <HStack justify="space-between" align="center" mb={3}>
            <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
              POOL INFO
            </Text>
            <ChevronUp size={16} color="white" style={{ transform: 'rotate(180deg)' }} />
          </HStack>

          <VStack spacing={2}>
            <Box w="100%" bg="gray.800" p={2} borderRadius="8px">
              <HStack justify="space-between">
                <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                  Pair created
                </Text>
                <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                  {age} ago
                </Text>
              </HStack>
            </Box>

            <Box w="100%" bg="gray.800" p={2} borderRadius="8px">
              <HStack justify="space-between">
                <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                  Pooled {pairData.token.symbol}
                </Text>
                <HStack spacing={2}>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                    {formatNumber(Math.floor(Math.random() * 50000000) + 10000000)}
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                    ${formatNumber(parseFloat((liquidity || '100000').toString().replace(/[$,]/g, '')) * 0.5).slice(1)}
                  </Text>
                </HStack>
              </HStack>
            </Box>

            <Box w="100%" bg="gray.800" p={2} borderRadius="8px">
              <HStack justify="space-between">
                <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                  Pooled {pairData.pairSuffix || 'SUI'}
                </Text>
                <HStack spacing={2}>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                    {(Math.random() * 100 + 10).toFixed(2)}
                  </Text>
                  <Text fontSize="12px" fontWeight="600" color="white" fontFamily="Dex">
                    ${formatNumber(parseFloat((liquidity || '100000').toString().replace(/[$,]/g, '')) * 0.5).slice(1)}
                  </Text>
                </HStack>
              </HStack>
            </Box>

            <Box w="100%" bg="gray.800" p={2} borderRadius="8px">
              <HStack justify="space-between" align="center">
                <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                  Pair
                </Text>
                <HStack spacing={2}>
                  <Box bg="gray.600" borderRadius="4px" p={1}>
                    <HStack spacing={1}>
                      <Text fontSize="12px" fontWeight="500" color="gray.300" fontFamily="Dex">
                        {pairData.pairAddress ?
                          `${pairData.pairAddress.slice(0, 5)}...${pairData.pairAddress.slice(-4)}` :
                          `${Math.random().toString(36).substring(2, 7)}...${Math.random().toString(36).substring(2, 6)}`
                        }
                      </Text>
                      <Box
                        opacity={0.6}
                        cursor="pointer"
                        _hover={{ opacity: 1 }}
                        onClick={() => copyToClipboard(pairData.pairAddress || 'dummy-pair-address', 'pairAddress')}
                      >
                        {copiedItems['pairAddress'] ? <Check size={12} color="#10b981" /> : <Copy size={12} color="white" />}
                      </Box>
                    </HStack>
                  </Box>
                  <ExternalLink size={12} color="white" />
                </HStack>
              </HStack>
            </Box>

            <Box w="100%" bg="gray.800" p={2} borderRadius="8px">
              <HStack justify="space-between" align="center">
                <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                  {pairData.token.symbol}
                </Text>
                <HStack spacing={2}>
                  <Box bg="gray.600" borderRadius="4px" p={1}>
                    <HStack spacing={1}>
                      <Text fontSize="12px" fontWeight="500" color="gray.300" fontFamily="Dex">
                        {pairData.baseTokenAddress ?
                          `${pairData.baseTokenAddress.slice(0, 5)}...${pairData.baseTokenAddress.slice(-4)}` :
                          `${Math.random().toString(36).substring(2, 7)}...${Math.random().toString(36).substring(2, 6)}`
                        }
                      </Text>
                      <Box
                        opacity={0.6}
                        cursor="pointer"
                        _hover={{ opacity: 1 }}
                        onClick={() => copyToClipboard(pairData.baseTokenAddress || 'dummy-token-address', 'baseTokenAddress')}
                      >
                        {copiedItems['baseTokenAddress'] ? <Check size={12} color="#10b981" /> : <Copy size={12} color="white" />}
                      </Box>
                    </HStack>
                  </Box>
                  <ExternalLink size={12} color="white" />
                </HStack>
              </HStack>
            </Box>

            <Box w="100%" bg="gray.800" p={2} borderRadius="8px">
              <HStack justify="space-between" align="center">
                <Text fontSize="12px" fontWeight="500" color="gray.400" fontFamily="Dex">
                  {pairData.pairSuffix || 'SUI'}
                </Text>
                <HStack spacing={2}>
                  <Box bg="gray.600" borderRadius="4px" p={1}>
                    <HStack spacing={1}>
                      <Text fontSize="12px" fontWeight="500" color="gray.300" fontFamily="Dex">
                        {pairData.quoteTokenAddress ?
                          `${pairData.quoteTokenAddress.slice(0, 5)}...${pairData.quoteTokenAddress.slice(-4)}` :
                          `${Math.random().toString(36).substring(2, 7)}...${Math.random().toString(36).substring(2, 6)}`
                        }
                      </Text>
                      <Box
                        opacity={0.6}
                        cursor="pointer"
                        _hover={{ opacity: 1 }}
                        onClick={() => copyToClipboard(pairData.quoteTokenAddress || 'dummy-quote-address', 'quoteTokenAddress')}
                      >
                        {copiedItems['quoteTokenAddress'] ? <Check size={12} color="#10b981" /> : <Copy size={12} color="white" />}
                      </Box>
                    </HStack>
                  </Box>
                  <ExternalLink size={12} color="white" />
                </HStack>
              </HStack>
            </Box>
          </VStack>
          <VStack spacing={2} w="100%" pt={2} pb={2}>
            <HStack spacing={1} w="100%">
              <Button
                flex="1"
                size="sm"
                bg="whiteAlpha.100"
                color="white"
                fontSize="12px"
                fontWeight="600"
                fontFamily="Dex"
                leftIcon={<Star size={12} />}
                _hover={{ bg: "whiteAlpha.200" }}
                borderRadius="lg"
                border="1px solid"
                borderColor="whiteAlpha.200"
              >
                Search on X
              </Button>
              <Button
                flex="1"
                size="sm"
                bg="whiteAlpha.100"
                color="white"
                fontSize="12px"
                fontWeight="600"
                fontFamily="Dex"
                leftIcon={<ExternalLink size={12} />}
                _hover={{ bg: "whiteAlpha.200" }}
                borderRadius="lg"
                border="1px solid"
                borderColor="whiteAlpha.200"
              >
                Other pairs
              </Button>
            </HStack>
          </VStack>
        </Box>
        <Box w="100%" bg="gray.900" p={4} borderRadius="8px">

          {/* Audit Section */}
          <Box
            w="100%"
            bg="whiteAlpha.50"
            borderRadius="lg"
            border="1px solid"
            borderColor="whiteAlpha.200"
            mb={3}
            overflow="hidden"
          >
            {/* Audit Header */}
            <HStack
              justify="space-between"
              p={3}
              cursor="pointer"
              onClick={() => setIsAuditExpanded(!isAuditExpanded)}
              _hover={{ bg: 'whiteAlpha.50' }}
              transition="all 0.2s"
            >
              <HStack spacing={2}>
                <Text fontSize="14px" fontWeight="700" color="white" fontFamily="Dex">
                  Audit
                </Text>
                <HStack spacing={1}>
                  <CheckCircle2 size={14} color="#10b981" />
                  <Text fontSize="12px" fontWeight="600" color="green.400">
                    No issues
                  </Text>
                </HStack>
              </HStack>
              <Box
                as={isAuditExpanded ? ChevronUp : ChevronDown}
                size={16}
                color="gray.400"
              />
            </HStack>

            {/* Audit Details - Collapsible */}
            {isAuditExpanded && (
              <Box
                borderTop="1px solid"
                borderColor="whiteAlpha.200"
                p={3}
                bg="whiteAlpha.25"
              >
                {/* Audit Items */}
                <VStack spacing={2} align="stretch">
                  <HStack justify="space-between">
                    <HStack spacing={2}>
                      <AlertCircle size={14} color="#6b7280" />
                      <Text fontSize="12px" color="gray.400" fontFamily="Dex">
                        Mintable
                      </Text>
                    </HStack>
                    <HStack spacing={1}>
                      <CheckCircle2 size={14} color="#10b981" />
                      <Text fontSize="12px" fontWeight="600" color="green.400">
                        No
                      </Text>
                    </HStack>
                  </HStack>

                  <HStack justify="space-between">
                    <HStack spacing={2}>
                      <AlertCircle size={14} color="#6b7280" />
                      <Text fontSize="12px" color="gray.400" fontFamily="Dex">
                        Freezable
                      </Text>
                    </HStack>
                    <HStack spacing={1}>
                      <CheckCircle2 size={14} color="#10b981" />
                      <Text fontSize="12px" fontWeight="600" color="green.400">
                        No
                      </Text>
                    </HStack>
                  </HStack>
                </VStack>

                {/* Warning Text */}
                <Text
                  fontSize="10px"
                  color="gray.500"
                  mt={3}
                  lineHeight="1.4"
                  fontFamily="Dex"
                >
                  Warning! Audits may not be 100% accurate! They are not intended as advice and should be considered in conjunction with other factors. DEX Screener does not validate nor assume responsibility for the accuracy of data obtained from these external auditors.{' '}
                </Text>
              </Box>
            )}
          </Box>

          {/* Boost Button */}
          <Button
            w="100%"
            h="44px"
            bg="linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)"
            color="black"
            fontSize="13px"
            fontWeight="700"
            fontFamily="Dex"
            _hover={{ bg: "linear-gradient(90deg, #fcd34d 0%, #fbbf24 100%)" }}
            borderRadius="lg"
            border="none"
            boxShadow="0 0 16px rgba(251, 191, 36, 0.4)"
            onClick={() => setShowBoostModal(true)}
            px={4}
          >
            <HStack spacing={2} justify="center" w="100%">
              <Zap size={16} color="black" fill="black" />
              <Text>Boost</Text>
              <Box
                bg="black"
                color="#fbbf24"
                px={2}
                py={0.5}
                borderRadius="md"
                fontSize="11px"
                fontWeight="700"
              >
                110
              </Box>
            </HStack>
          </Button>

          {/* Boost Stats */}
          <HStack
            mt={2}
            spacing={2}
            w="100%"
          >
            <Box
              as="button"
              flex={1}
              bg={votedButton === 'rocket' ? "gray.700" : "whiteAlpha.50"}
              borderRadius="md"
              py={2}
              px={2}
              border="1px solid"
              borderColor="whiteAlpha.200"
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              opacity={1}
              transition="all 0.2s"
              _hover={votedButton && votedButton !== 'rocket' ? {} : { bg: votedButton === 'rocket' ? "gray.600" : "whiteAlpha.100", transform: "scale(1.05)" }}
              _active={votedButton && votedButton !== 'rocket' ? {} : { transform: "scale(0.95)" }}
              onClick={() => handleBoostClick('rocket')}
            >
              <Rocket size={16} color="#ef4444" />
              <Text fontSize="13px" fontWeight="700" color="white" mt={1}>
                {boostStats.rocket}
              </Text>
            </Box>

            <Box
              as="button"
              flex={1}
              bg={votedButton === 'flame' ? "gray.700" : "whiteAlpha.50"}
              borderRadius="md"
              py={2}
              px={2}
              border="1px solid"
              borderColor="whiteAlpha.200"
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              opacity={1}
              transition="all 0.2s"
              _hover={votedButton && votedButton !== 'flame' ? {} : { bg: votedButton === 'flame' ? "gray.600" : "whiteAlpha.100", transform: "scale(1.05)" }}
              _active={votedButton && votedButton !== 'flame' ? {} : { transform: "scale(0.95)" }}
              onClick={() => handleBoostClick('flame')}
            >
              <Flame size={16} color="#f97316" />
              <Text fontSize="13px" fontWeight="700" color="white" mt={1}>
                {boostStats.flame}
              </Text>
            </Box>

            <Box
              as="button"
              flex={1}
              bg={votedButton === 'trending' ? "gray.700" : "whiteAlpha.50"}
              borderRadius="md"
              py={2}
              px={2}
              border="1px solid"
              borderColor="whiteAlpha.200"
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              opacity={1}
              transition="all 0.2s"
              _hover={votedButton && votedButton !== 'trending' ? {} : { bg: votedButton === 'trending' ? "gray.600" : "whiteAlpha.100", transform: "scale(1.05)" }}
              _active={votedButton && votedButton !== 'trending' ? {} : { transform: "scale(0.95)" }}
              onClick={() => handleBoostClick('trending')}
            >
              <TrendingUp size={16} color="#06b6d4" />
              <Text fontSize="13px" fontWeight="700" color="white" mt={1}>
                {boostStats.trending}
              </Text>
            </Box>

            <Box
              as="button"
              flex={1}
              bg={votedButton === 'flag' ? "gray.700" : "whiteAlpha.50"}
              borderRadius="md"
              py={2}
              px={2}
              border="1px solid"
              borderColor="whiteAlpha.200"
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              opacity={1}
              transition="all 0.2s"
              _hover={votedButton && votedButton !== 'flag' ? {} : { bg: votedButton === 'flag' ? "gray.600" : "whiteAlpha.100", transform: "scale(1.05)" }}
              _active={votedButton && votedButton !== 'flag' ? {} : { transform: "scale(0.95)" }}
              onClick={() => handleBoostClick('flag')}
            >
              <Flag size={16} color="#ef4444" />
              <Text fontSize="13px" fontWeight="700" color="white" mt={1}>
                {boostStats.flag}
              </Text>
            </Box>
          </HStack>
        </Box>

        <Box
          w="100%"
          bg="linear-gradient(135deg, #18181b 60%, #23232b 100%)"
          borderRadius="16px"
          boxShadow="0 2px 16px 0 rgba(0,0,0,0.22)"
          p={4}
          mt={3}
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          {/* Token Banner Image */}
          <Box
            w="90%"
            mb={3}
            overflow="hidden"
            borderRadius="12px"
            boxShadow="0 4px 16px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3)"
          >
            <Image
              src="/banner/Token.avif"
              alt="Token Banner"
              w="100%"
              h="auto"
              objectFit="cover"
            />
          </Box>

          {/* Token Name */}
          <Text
            fontSize="18px"
            fontWeight="700"
            color="white"
            mb={3}
            textAlign="center"
            fontFamily="Dex"
            letterSpacing="0.5px"
          >
            {pairData.token?.symbol || "TOKEN"}
          </Text>

          {/* Social Buttons */}
          <VStack spacing={2} mb={3} w="100%" px={4}>
            <HStack spacing={2} w="100%">
              <Button
                as="a"
                href={pairData.token?.website || "#"}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                leftIcon={<ExternalLink size={14} />}
                bg="#2a2a2a"
                color="white"
                borderRadius="md"
                _hover={{ bg: "#3a3a3a" }}
                fontWeight="600"
                fontSize="13px"
                flex={1}
                h="36px"
                justifyContent="center"
              >
                Website
              </Button>
              <Button
                as="a"
                href={pairData.token?.twitter || "https://twitter.com/"}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                leftIcon={
                  <Image src="/social-icons/x.svg" alt="X" boxSize="14px" />
                }
                bg="#2a2a2a"
                color="white"
                borderRadius="md"
                _hover={{ bg: "#3a3a3a" }}
                fontWeight="600"
                fontSize="13px"
                flex={1}
                h="36px"
                justifyContent="center"
              >
                Twitter
              </Button>
            </HStack>
            <Button
              as="a"
              href={pairData.token?.telegram || "https://t.me/"}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              leftIcon={
                <Image src="/social-icons/telegram.svg" alt="Telegram" boxSize="14px" />
              }
              bg="#2a2a2a"
              color="white"
              borderRadius="md"
              _hover={{ bg: "#3a3a3a" }}
              fontWeight="600"
              fontSize="13px"
              w="100%"
              h="36px"
              justifyContent="center"
            >
              Telegram
            </Button>
          </VStack>

          {/* Description */}
          <Text
            fontSize="13px"
            color="gray.400"
            textAlign="center"
            fontWeight="400"
            mb={3}
            px={4}
            lineHeight="1.5"
          >
            {pairData.token?.description || "Delusional cult of bulls who always have HOPE"}
          </Text>

          {/* Claim DEX Screener Profile Button */}
          <Button
            as="a"
            href="https://dexscreener.com"
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            bg="whiteAlpha.50"
            color="white"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="lg"
            _hover={{ bg: "whiteAlpha.100", borderColor: "whiteAlpha.300" }}
            fontWeight="600"
            fontSize="11px"
            w="calc(100% - 32px)"
            mx={4}
            mb={3}
            h="36px"
            px={2}
            whiteSpace="nowrap"
            overflow="hidden"
            textOverflow="ellipsis"
          >
            <HStack spacing={1}>
              <Text fontSize="16px">🦎</Text>
              <Text>Claim Your <Text as="span" fontWeight="700">Token Profile</Text></Text>
            </HStack>
          </Button>
        </Box>


        <Box
          w="100%"
          bg="gray.900"
          borderRadius="8px"
          p={4}
          mt={3}
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          {/* Top Input */}
          <Box
            w="100%"
            bg="whiteAlpha.50"
            borderRadius="lg"
            border="1px solid"
            borderColor="whiteAlpha.200"
            px={3}
            py={2}
            mb={2}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Input
              value={swapped ? (selectedCurrency === 'USD' ? usdAmount : nativeAmount) : tokenAmount}
              onChange={e => {
                if (swapped) {
                  if (selectedCurrency === 'USD') {
                    handleUsdAmountChange(e.target.value);
                  } else {
                    handleNativeAmountChange(e.target.value);
                  }
                } else {
                  handleTokenAmountChange(e.target.value);
                }
              }}
              fontSize="14px"
              fontWeight="600"
              color="white"
              fontFamily="Dex"
              bg="transparent"
              border="none"
              textAlign="left"
              h="24px"
              p={0}
              _focus={{ outline: 'none' }}
              _placeholder={{ color: 'gray.500' }}
              placeholder="1"
            />
            <Text fontSize="12px" color="gray.400" fontWeight="600" ml={2}>
              {swapped ? selectedCurrency : pairData.token?.symbol || 'TOKEN'}
            </Text>
          </Box>

          {/* Swap Icon */}
          <Box my={1} cursor="pointer" onClick={() => setSwapped(s => !s)}>
            <ChevronUp
              size={20}
              color="#888"
              style={{ transform: swapped ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
            />
          </Box>

          {/* Bottom Input */}
          <Box
            w="100%"
            bg="whiteAlpha.50"
            borderRadius="lg"
            border="1px solid"
            borderColor="whiteAlpha.200"
            px={3}
            py={2}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Input
              value={swapped ? tokenAmount : (selectedCurrency === 'USD' ? usdAmount : nativeAmount)}
              onChange={e => {
                if (swapped) {
                  handleTokenAmountChange(e.target.value);
                } else {
                  if (selectedCurrency === 'USD') {
                    handleUsdAmountChange(e.target.value);
                  } else {
                    handleNativeAmountChange(e.target.value);
                  }
                }
              }}
              fontSize="14px"
              fontWeight="600"
              color="white"
              fontFamily="Dex"
              bg="transparent"
              border="none"
              textAlign="left"
              h="24px"
              p={0}
              _focus={{ outline: 'none' }}
              _placeholder={{ color: 'gray.500' }}
              placeholder="0.00"
            />
            <HStack spacing={2}>
              <Text
                fontSize="12px"
                color={selectedCurrency === 'USD' ? '#10b981' : '#666'}
                fontWeight="600"
                cursor="pointer"
                onClick={() => setSelectedCurrency('USD')}
                _hover={{ color: '#10b981' }}
              >
                {selectedCurrency === 'USD'}USD
              </Text>
              <Text
                fontSize="12px"
                color={selectedCurrency === nativeSymbol ? '#10b981' : '#666'}
                fontWeight="600"
                cursor="pointer"
                onClick={() => setSelectedCurrency(nativeSymbol)}
                _hover={{ color: '#10b981' }}
              >
                {selectedCurrency === nativeSymbol}{nativeSymbol}
              </Text>
            </HStack>
          </Box>

          {/* Embed Chart Button */}
          {/* <Button
    w="100%"
    mt={2}
    bg="gray.800"
    color="white"
    borderRadius="8px"
    fontWeight="700"
    fontSize="14px"
    leftIcon={
      <Box as="span" fontSize="18px" color="gray.300">
        {'</>'}
      </Box>
    }
    _hover={{ bg: "#50C878" }}
  >
    Embed this chart
  </Button> */}

          {/* Chart Attribution */}
          <Link href="https://www.tradingview.com/" isExternal>
            <Text
              mt={1}
              fontSize="11px"
              color="gray.500"
              textAlign="center"
              fontWeight="500"
              textDecoration="underline"
              cursor="pointer"
            >
              Powered by TradingView.
            </Text>
          </Link>
        </Box>



      </VStack>

      <CreateAlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        pairData={pairData}
        chainId={chainId}
      />

      <BoostModal
        isOpen={showBoostModal}
        onClose={() => setShowBoostModal(false)}
        tokenSymbol={pairData?.token?.symbol || 'TOKEN'}
      />
    </Box>

  )
}

export default TokenSidebar
