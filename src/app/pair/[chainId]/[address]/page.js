'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import {
  Box,
  Text,
  HStack,
  VStack,
  Spinner,
  Button,
  useBreakpointValue,
} from '@chakra-ui/react'
// FooterSelector component for mobile view
const FooterSelector = ({ selected, setSelected }) => {
  const options = [
    { key: 'info', label: 'Info' },
    { key: 'chart', label: 'Chart' },
    { key: 'transactions', label: 'Transactions' },
  ];
  return (
    <Box
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      zIndex={120}
      bg="black"
      borderTop="2px solid"
      borderColor="whiteAlpha.300"
      display="flex"
      justifyContent="space-around"
      alignItems="center"
      height="60px"
      px={2}
      boxShadow="0 -4px 24px 0 rgba(0,0,0,0.22), 0 -1.5px 0 0 #2a4365"
      gap={2}
      style={{
        transition: 'box-shadow 0.2s',
        backdropFilter: 'blur(12px)',
      }}
    >
      {options.map(opt => (
        <Button
          key={opt.key}
          variant={selected === opt.key ? 'solid' : 'ghost'}
          colorScheme={selected === opt.key ? 'blue' : 'gray'}
          size="lg"
          fontWeight="bold"
          fontFamily="Dex"
          borderRadius="lg"
          flex={1}
          mx={1}
          py={3}
          fontSize="md"
          boxShadow={selected === opt.key ? '0 2px 8px 0 #3182ce33' : 'none'}
          _focus={{ boxShadow: '0 0 0 2px #3182ce' }}
          onClick={() => setSelected(opt.key)}
        >
          {opt.label}
        </Button>
      ))}
    </Box>
  );
};
import HotBar from '@/app/components/HotBar'
import TradingViewChart from '@/app/components/TradingViewChart'
// Moralis chart - commented out, now using TradingView for Solana
// import { PriceChartWidget } from '@/components/PriceChart'
import TransactionsTable from '@/app/components/TransactionsTable'
import TokenSidebar from '@/app/components/TokenSidebar'
import { formatPrice, formatNumber, getTimeAgo } from '@/utils/formatters'
import { getChainData, getDexIcon } from '@/utils/chainUtils'
import { useSidebar } from '@/contexts/SidebarContext'



export default function PairPage() {
  const params = useParams();
  const router = useRouter();
  const { chainId, address } = params;
  const { isCollapsed } = useSidebar();
  const [pairData, setPairData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartHeight, setChartHeight] = useState(60);
  // Responsive: show footer selector on mobile
  const isMobile = useBreakpointValue({ base: true, md: false });
  const [mobileTab, setMobileTab] = useState(() => {
    // Initialize from localStorage if available
    if (typeof window !== 'undefined') {
      return localStorage.getItem('pairMobileTab') || 'info';
    }
    return 'info';
  });

  // Persist mobile tab selection to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pairMobileTab', mobileTab);
    }
  }, [mobileTab]);

  // Step 1: Initial fetch for chart and pair data
  useEffect(() => {
    let ignore = false;
    async function fetchPairData() {
      try {
        setLoading(true);
        // Handle mock addresses from our pairs table
        if (address.startsWith(chainId + '-pair-')) {
          const chainData = getChainData(chainId);
          const mockPair = {
            id: 1,
            token: {
              name: `Mock Token ${address.split('-').pop()}`,
              symbol: `MTK${address.split('-').pop()}`,
              icon: chainData.chainIcon
            },
            quoteToken: {
              name: chainData.pairSuffix === 'SOL' ? 'Solana' : 'Ethereum',
              symbol: chainData.pairSuffix || 'SOL',
              icon: chainData.chainIcon
            },
            dexId: 'raydium',
            dexIcon: getDexIcon('raydium'),
            price: formatPrice(Math.random() * 10),
            priceNative: (Math.random() * 0.001).toFixed(6),
            age: '2h 15m',
            txns: {
              buys: Math.floor(Math.random() * 1000) + 100,
              sells: Math.floor(Math.random() * 500) + 50
            },
            volume: formatNumber(Math.random() * 1000000),
            makers: Math.floor(Math.random() * 500) + 50,
            priceChange5m: (Math.random() - 0.5) * 10,
            priceChange1h: (Math.random() - 0.5) * 20,
            priceChange6h: (Math.random() - 0.5) * 30,
            priceChange24h: (Math.random() - 0.5) * 50,
            liquidity: formatNumber(Math.random() * 500000),
            mcap: formatNumber(Math.random() * 10000000),
            chainIcon: chainData.chainIcon,
            pairSuffix: chainData.pairSuffix,
            pairAddress: address,
            url: null
          };
          setPairData(mockPair);
          // Generate sample chart data
          const now = Date.now();
          const sampleData = Array.from({ length: 100 }, (_, i) => {
            const timestamp = Math.floor((now - (100 - i) * 60000) / 1000);
            const basePrice = parseFloat(mockPair.price.replace(/[$,]/g, '')) || 1;
            const volatility = 0.02;
            const change = (Math.random() - 0.5) * volatility;
            const price = Math.max(0.000001, basePrice * (1 + change));
            return {
              time: timestamp,
              open: price * (0.99 + Math.random() * 0.02),
              high: price * (1.001 + Math.random() * 0.02),
              low: price * (0.999 - Math.random() * 0.02),
              close: price,
              volume: Math.floor(Math.random() * 1000000 + 100000)
            };
          });
          setChartData(sampleData);
          setError(null);
          setLoading(false);
          return;
        }
        if (chainId === 'sui') {
          // Sui: do not fetch Bluefin API, rely on WebSocket for candlesticks
          setError(null);
          setLoading(false);
          return;
        } else {
          // Fetch pair data from DexScreener API for other chains
          const response = await fetch(`https://api.dexscreener.com/latest/dex/pairs/${chainId}/${address}`);
          if (!response.ok) {
            throw new Error(`Failed to fetch pair data: ${response.status}`);
          }
          const data = await response.json();
          if (!data.pair) {
            throw new Error('Pair not found');
          }
          const pair = data.pair;
          const chainData = getChainData(chainId);
          // Transform pair data
          const transformedPair = {
            id: 1,
            token: {
              name: pair.baseToken?.name || 'Unknown',
              symbol: pair.baseToken?.symbol || 'N/A',
              icon: pair.baseToken?.logo || chainData.chainIcon
            },
            quoteToken: {
              name: pair.quoteToken?.name || 'Unknown',
              symbol: pair.quoteToken?.symbol || 'N/A',
              icon: pair.quoteToken?.logo || chainData.chainIcon
            },
            dexId: pair.dexId || 'raydium',
            dexIcon: getDexIcon(pair.dexId),
            price: formatPrice(parseFloat(pair.priceUsd || 0)),
            priceNative: pair.priceNative || '0',
            age: getTimeAgo(pair.pairCreatedAt || Date.now()),
            txns: {
              buys: pair.txns?.h24?.buys || 0,
              sells: pair.txns?.h24?.sells || 0
            },
            volume: formatNumber(parseFloat(pair.volume?.h24 || 0)),
            makers: pair.txns?.h24?.makers || 0,
            priceChange5m: parseFloat(pair.priceChange?.m5 || 0),
            priceChange1h: parseFloat(pair.priceChange?.h1 || 0),
            priceChange6h: parseFloat(pair.priceChange?.h6 || 0),
            priceChange24h: parseFloat(pair.priceChange?.h24 || 0),
            liquidity: formatNumber(parseFloat(pair.liquidity?.usd || 0)),
            mcap: formatNumber(parseFloat(pair.marketCap || pair.fdv || 0)),
            chainIcon: chainData.chainIcon,
            pairSuffix: chainData.pairSuffix,
            pairAddress: pair.pairAddress,
            baseTokenAddress: pair.baseToken?.address,
            quoteTokenAddress: pair.quoteToken?.address,
            url: pair.url
          };
          setPairData(transformedPair);
          // Generate sample chart data (in a real app, you'd fetch this from an API)
          const now = Date.now();
          const sampleData = Array.from({ length: 100 }, (_, i) => {
            const timestamp = Math.floor((now - (100 - i) * 60000) / 1000); // 1 minute intervals
            const basePrice = parseFloat(pair.priceUsd || Math.random() * 10);
            const volatility = 0.02;
            const change = (Math.random() - 0.5) * volatility;
            const price = Math.max(0.000001, basePrice * (1 + change));
            return {
              time: timestamp,
              open: price * (0.99 + Math.random() * 0.02),
              high: price * (1.001 + Math.random() * 0.02),
              low: price * (0.999 - Math.random() * 0.02),
              close: price,
              volume: Math.floor(Math.random() * 1000000 + 100000)
            };
          });
          setChartData(sampleData);
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching pair data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (chainId && address) fetchPairData();
    return () => { ignore = true; };
  }, [chainId, address]);

  // Step 2: WebSocket for live price and candlestick updates (SUI only)
  useEffect(() => {
    if (chainId !== 'sui' || !address) return;
    let ws;
    let closed = false;
    function connectWS() {
      ws = new window.WebSocket(process.env.NEXT_PUBLIC_WS_URL);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          // Handle candlestick_update for this pool
          if (msg.type === 'candlestick_update' && msg.data && msg.data.poolId === address && Array.isArray(msg.data.candles)) {
            setChartData(msg.data.candles);
            return;
          }
          // Fallback: handle price_update for this pool (legacy, for smoothness)
          if (msg.type === 'price_update' && msg.data && msg.data.poolId === address) {
            setChartData(prev => {
              if (!prev || prev.length === 0) return prev;
              const last = prev[prev.length - 1];
              const now = Math.floor(new Date().getTime() / 1000);
              const hour = 60 * 60;
              const currentHour = now - (now % hour);
              if (last.time === currentHour) {
                const price = msg.data.price;
                return [
                  ...prev.slice(0, -1),
                  {
                    ...last,
                    close: price,
                    high: Math.max(last.high, price),
                    low: Math.min(last.low, price)
                  }
                ];
              } else if (currentHour > last.time) {
                const price = msg.data.price;
                return [
                  ...prev,
                  {
                    time: currentHour,
                    open: last.close,
                    high: price,
                    low: price,
                    close: price,
                    volume: 0
                  }
                ];
              }
              return prev;
            });
          }
        } catch (err) { }
      };
      ws.onclose = () => {
        if (!closed) setTimeout(connectWS, 2000);
      };
    }
    connectWS();
    return () => {
      closed = true;
      if (ws) ws.close();
    };
  }, [chainId, address]);



  if (loading) {
    return (
      <Box minHeight="100vh" bg="blue.975" p={{ base: 2, md: 6 }}>
        <Box
          bg="blue.975"
          borderRadius="xl"
          border="1px solid"
          borderColor="whiteAlpha.200"
          p={8}
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="400px"
        >
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.400" />
            <Text color="whiteAlpha.600">Loading pair data...</Text>
          </VStack>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box minHeight="100vh" bg="blue.975" p={{ base: 2, md: 6 }}>
        <Box
          bg="blue.975"
          borderRadius="xl"
          border="1px solid"
          borderColor="red.400"
          p={6}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          minHeight="400px"
        >
          <Text color="red.400" fontSize="lg" fontWeight="medium" mb={4}>
            ⚠️ {error}
          </Text>
          <Button
            variant="outline"
            color="whiteAlpha.700"
            borderColor="whiteAlpha.300"
            onClick={() => router.push('/')}
          >
            Back to Pairs
          </Button>
        </Box>
      </Box>
    );
  }

  // Responsive layout
  if (isMobile) {
    // Height of footer
    const FOOTER_HEIGHT = 64;
    return (
      <Box minHeight="100vh" bg="blue.975" p={0} position="relative">
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={`${FOOTER_HEIGHT}px`}
          overflowY="auto"
          overflowX="hidden"
          p={0}
          m={0}
          display="flex"
          flexDirection="column"
          alignItems="stretch"
        >
          {mobileTab === 'info' && (
            <Box
              width="100%"
              height="100%"
              p={0}
              m={0}
              overflowY="auto"
              overflowX="hidden"
            >
              <TokenSidebar pairData={chainId === 'sui' ? { token: { symbol: 'SUI', name: 'Sui', icon: '/chain-icons/sui.svg' }, quoteToken: { symbol: 'USDC', name: 'USD Coin', icon: '/chain-icons/ethereum.svg' }, price: '0', volume: '0', liquidity: '0', mcap: '0', txns: { buys: 0, sells: 0 }, age: 'N/A', makers: 0, priceChange5m: 0, priceChange1h: 0, priceChange6h: 0, priceChange24h: 0, chainIcon: '/chain-icons/sui.svg', pairSuffix: 'SUI', pairAddress: address } : pairData} chainId={chainId} />
            </Box>
          )}
          {mobileTab === 'chart' && (
            <Box w="100%" h="100%" bg="#0a0a0a" display="flex" flexDirection="column" overflow="hidden" pb={8}>
              {/* Moralis chart - commented out, now using TradingView for all chains including Solana */}
              {/* {chainId === 'solana' ? (
                <PriceChartWidget pairAddress={address} />
              ) : (
                <TradingViewChart key={`${chainId}-${address}`} pairAddress={address} symbol={pairData?.token?.symbol || 'SUI/USDC'} />
              )} */}
              <TradingViewChart key={`${chainId}-${address}`} pairAddress={address} symbol={pairData?.token?.symbol || (chainId === 'solana' ? 'SOL/USDC' : 'SUI/USDC')} />
            </Box>
          )}
          {mobileTab === 'transactions' && (
            <Box w="100vw" minH="calc(100vh - 64px)" h="100%" maxH="100%" overflowX="auto" display="flex" flexDirection="column">
              <TransactionsTable pairData={pairData} chainId={chainId} />
            </Box>
          )}
        </Box>
        <FooterSelector selected={mobileTab} setSelected={setMobileTab} />
      </Box>
    );
  }

  // Desktop layout
  // Calculate available width: viewport - left sidebar - right sidebar - padding
  const sidebarWidth = isCollapsed ? 60 : 220;
  const rightSidebarWidth = 300;
  const padding = 48; // 24px on each side
  const maxChartWidth = `calc(100vw - ${sidebarWidth}px - ${rightSidebarWidth}px - ${padding}px)`;

  return (
    <Box minHeight="100vh" bg="blue.975" p={{ base: 2, md: 6 }}>
      {/* Main Content Area with Chart and Sidebar */}
      <Box width="100%" maxWidth={{ base: "100%", md: maxChartWidth }} height="calc(100vh - 48px)">
        {/* Left Side - Chart Only */}
        <VStack className="left-panel" spacing={0} width="100%" align="stretch" height="100%">
          {/* Simple Navigation */}
          <HStack justify="space-between" align="center" mb={4}>
            <VStack spacing={0} align="start">
              <HotBar />
            </VStack>
          </HStack>

          {/* Chart - Adjustable Height with Resize Handle */}
          <Box
            className="chart-container"
            bg="#0a0a0a"
            borderRadius="xl"
            border="1px solid"
            borderColor="whiteAlpha.200"
            height={`${chartHeight}%`}
            maxHeight={`${chartHeight}%`}
            position="relative"
            minHeight="400px"
            display="flex"
            flexDirection="column"
            overflow="hidden"
            width="100%"
          >
            {/* Moralis chart - commented out, now using TradingView for all chains including Solana */}
            {/* {chainId === 'solana' ? (
              <PriceChartWidget pairAddress={address} />
            ) : (
              <Box width="100%" height="100%" position="relative">
                <TradingViewChart
                  key={`${chainId}-${address}`}
                  pairAddress={address}
                  symbol={pairData?.token?.symbol || 'SUI/USDC'}
                />
              </Box>
            )} */}
            <Box width="100%" height="100%" position="relative">
              <TradingViewChart
                key={`${chainId}-${address}`}
                pairAddress={address}
                symbol={pairData?.token?.symbol || (chainId === 'solana' ? 'SOL/USDC' : 'SUI/USDC')}
              />
            </Box>
            {/* Resize Handle */}
            <Box
              position="absolute"
              bottom="0"
              left="0"
              right="0"
              height="6px"
              bg="transparent"
              cursor="ns-resize"
              display="flex"
              alignItems="center"
              justifyContent="center"
              _hover={{
                bg: "whiteAlpha.100"
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                const startY = e.clientY;
                const startHeight = chartHeight;
                const handleMouseMove = (moveEvent) => {
                  const deltaY = moveEvent.clientY - startY;
                  const containerHeight = e.target.closest('.left-panel').offsetHeight;
                  const heightChange = (deltaY / containerHeight) * 100;
                  const newHeight = Math.max(20, Math.min(80, startHeight + heightChange));
                  setChartHeight(newHeight);
                };
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                  document.body.style.userSelect = 'auto';
                };
                document.body.style.userSelect = 'none';
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            >
              {/* Resize Handle Visual Indicator */}
              <Box
                width="40px"
                height="3px"
                bg="whiteAlpha.400"
                borderRadius="full"
              />
            </Box>
          </Box>
          {/* Transactions Table - Bottom Area */}
          <Box height={`${100 - chartHeight}%`} minHeight="280px" pt={4}>
            <TransactionsTable pairData={pairData} chainId={chainId} />
          </Box>
        </VStack>
        {/* Right Side - Token Sidebar */}
        <TokenSidebar pairData={chainId === 'sui' ? { token: { symbol: 'SUI', name: 'Sui', icon: '/chain-icons/sui.svg' }, quoteToken: { symbol: 'USDC', name: 'USD Coin', icon: '/chain-icons/ethereum.svg' }, price: '0', volume: '0', liquidity: '0', mcap: '0', txns: { buys: 0, sells: 0 }, age: 'N/A', makers: 0, priceChange5m: 0, priceChange1h: 0, priceChange6h: 0, priceChange24h: 0, chainIcon: '/chain-icons/sui.svg', pairSuffix: 'SUI', pairAddress: address } : pairData} chainId={chainId} />
      </Box>
    </Box>
  );
}
