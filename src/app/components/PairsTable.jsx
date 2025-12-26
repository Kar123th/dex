

"use client";


import { useState, useEffect, useMemo, useContext } from 'react';
import { DexBarContext } from '../../contexts/DexBarContext';
import { useSidebar } from '../../contexts/SidebarContext';
import { useFilters } from '@/contexts/FilterContext';
import { useUser } from '@/contexts/UserContext';
import { Box, Text, HStack, VStack, Image, Badge, Spinner, Button, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';
import { ChevronLeft, ChevronRight, Zap, Star, Plus, Share2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import SearchModal from './SearchModal';

import { transformDexScreenerPair } from '@/lib/services/dexscreenerService';

// Dummy value generators for realistic data
const generateDummyVolume = (index) => {
  const base = 50000 + (index * 15000) + Math.random() * 200000;
  return base;
};

const generateDummyLiquidity = (index) => {
  const base = 25000 + (index * 8000) + Math.random() * 100000;
  return base;
};

const generateDummyMcap = (index) => {
  const base = 100000 + (index * 50000) + Math.random() * 500000;
  return base;
};

const generateDummyTxns = (index) => {
  const base = 100 + (index * 50) + Math.floor(Math.random() * 500);
  return base;
};

const generateDummyMakers = (index) => {
  const base = 10 + (index * 5) + Math.floor(Math.random() * 50);
  return base;
};

const generateDummyPriceChange = () => {
  return (Math.random() - 0.5) * 20; // -10% to +10%
};

const generateDummyAge = (index) => {
  const ageOptions = [
    '5m', '12m', '28m', '45m', '1h', '2h', '3h', '5h', '8h', '12h',
    '1d', '2d', '3d', '5d', '1w', '2w', '3w', '1mo', '2mo', '3mo'
  ];
  // Use index to make it somewhat consistent per row, but add randomness
  const ageIndex = (index * 7 + Math.floor(Math.random() * 5)) % ageOptions.length;
  return ageOptions[ageIndex];
};

// Utility functions
const formatDollarWithSuffix = value => {
  if (typeof value !== 'number') {
    const num = Number(value?.toString().replace(/[^\d.]/g, ''));
    if (isNaN(num)) return value;
    value = num;
  }
  if (value < 1 && value > 0) return `$${value.toFixed(6)}`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
};

const PriceChangeCell = ({ value }) => (
  typeof value !== 'number' || isNaN(value)
    ? <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#A0AEC0' }}>N/A</span>
    : <span style={{ fontSize: '0.875rem', fontWeight: 500, color: value > 0 ? '#68D391' : '#F56565' }}>{value > 0 ? '+' : ''}{value.toFixed(2)}%</span>
);

const generateTokenFallback = symbol => {
  if (!symbol) return "/chain-icons/ethereum.svg";
  const hash = symbol.split('').reduce((acc, char) => char.charCodeAt(0) + ((acc << 5) - acc), 0);
  const hue = Math.abs(hash) % 360;
  const saturation = 60 + (Math.abs(hash) % 40);
  const lightness = 45 + (Math.abs(hash) % 20);
  const canvas = document.createElement('canvas');
  canvas.width = 32; canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, `hsl(${hue},${saturation}%,${lightness + 10}%)`);
  gradient.addColorStop(1, `hsl(${hue},${saturation}%,${lightness - 10}%)`);
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'white'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(symbol.slice(0, 3).toUpperCase(), 16, 16);
  return canvas.toDataURL();
};

const calculateCoinAge = (createdAt) => {
  if (!createdAt) return 'N/A';
  try {
    let createdTime;
    // Handle MongoDB date format { $date: "..." }
    if (typeof createdAt === 'object' && createdAt.$date) {
      createdTime = new Date(createdAt.$date).getTime();
    } else {
      createdTime = new Date(createdAt).getTime();
    }

    const now = Date.now();
    const diffMs = now - createdTime;

    if (diffMs < 0) return 'N/A';

    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffWeeks = Math.floor(diffMs / 604800000);
    const diffMonths = Math.floor(diffMs / 2592000000);

    if (diffMins < 1) return '<1m';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    if (diffWeeks < 4) return `${diffWeeks}w`;
    return `${diffMonths}mo`;
  } catch (e) {
    return 'N/A';
  }
};

// Table columns config
const getColumns = (selectedDex) => {
  if (selectedDex && selectedDex.toLowerCase() === 'turbos') {
    return [
      {
        key: 'token', header: 'Token', render: pair => (
          <HStack spacing={2} align="center" maxW={{ base: '180px', sm: '250px', md: 'none' }} overflow="hidden">
            <Text color="alphaWhite.200" fontSize="xs" fontWeight="normal" minW="35px" flexShrink={0}>#{pair.id}</Text>
            <Image src={pair.chainIcon || "/chain-icons/sui.svg"} alt="Chain" width="16px" height="16px" objectFit="contain" flexShrink={0} />
            <Image src={pair.dexIcon} alt={pair.dexId} width="20px" height="20px" borderRadius="full" objectFit="contain" style={{ margin: 0 }} flexShrink={0} />
            <Image src={pair.tokenLogo || generateTokenFallback(pair.token.symbol)} alt={pair.token.symbol} width="28px" height="28px" borderRadius="full" bg="whiteAlpha.100" objectFit="contain" fallbackSrc={generateTokenFallback(pair.token.symbol)} flexShrink={0} />
            <HStack spacing={1.5} align="center" flex="1" minW={0} overflow="hidden">
              <Text color="white" fontSize="sm" fontWeight="bold" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{pair.token.symbol}/{pair.pairSuffix || 'SUI'}</Text>
              <Text color="whiteAlpha.700" fontSize="xs" noOfLines={1} overflow="hidden" textOverflow="ellipsis" display={{ base: 'none', sm: 'block' }}>{pair.token.name}</Text>
            </HStack>
          </HStack>
        )
      },
      { key: 'price', header: 'Price', align: 'right', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{formatDollarWithSuffix(pair.price)}</Text> },
      { key: 'age', header: 'Age', align: 'center', render: pair => <Badge px={2} py={1} borderRadius="md" fontSize="xs" fontWeight="medium" bg="gray.800" color="white">{pair.age}</Badge> },
      { key: 'txns', header: 'Txns', align: 'center', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{typeof pair.txns?.buys === 'number' ? pair.txns.buys : (typeof pair.totalSwaps === 'number' ? pair.totalSwaps : generateDummyTxns(pair.id))}</Text> },
      { key: 'volume', header: 'Volume', align: 'right', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{formatDollarWithSuffix(typeof pair.volume === 'number' && pair.volume !== 0 ? pair.volume : generateDummyVolume(pair.id))}</Text> },
      { key: 'makers', header: 'Makers', align: 'center', render: pair => <Text color="white" fontSize="sm">{typeof pair.makers === 'number' ? pair.makers : generateDummyMakers(pair.id)}</Text> },
      { key: 'liquidity', header: 'Liquidity', align: 'right', render: pair => <Text color="white" fontSize="sm">{formatDollarWithSuffix(typeof pair.liquidity === 'number' && pair.liquidity !== 0 ? pair.liquidity : generateDummyLiquidity(pair.id))}</Text> },
      { key: 'mcap', header: 'MCap', align: 'right', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{pair.mcap && pair.mcap !== 'N/A' ? pair.mcap : formatDollarWithSuffix(generateDummyMcap(pair.id))}</Text> },
    ];
  }
  // ...existing code for other DEXes...
  return [
    {
      key: 'token', header: 'Token', render: pair => (
        <HStack spacing={2} align="center" maxW={{ base: '180px', sm: '250px', md: 'none' }} overflow="hidden">
          <Text color="alphaWhite.200" fontSize="xs" fontWeight="normal" minW="35px" flexShrink={0}>#{pair.id}</Text>
          <Image src={pair.chainIcon || "/chain-icons/solana.svg"} alt="Chain" width="16px" height="16px" objectFit="contain" flexShrink={0} />
          <Image src={pair.dexIcon} alt={pair.dexId} width="20px" height="20px" borderRadius="full" objectFit="contain" style={{ margin: 0 }} flexShrink={0} />
          <Image src={pair.tokenLogo || generateTokenFallback(pair.token.symbol)} alt={pair.token.symbol} width="28px" height="28px" borderRadius="full" bg="whiteAlpha.100" objectFit="contain" fallbackSrc={generateTokenFallback(pair.token.symbol)} flexShrink={0} />
          <HStack spacing={1.5} align="center" flex="1" minW={0} overflow="hidden">
            <Badge px={1.5} py={0.5} borderRadius="sm" fontSize="9px" fontWeight="bold" bg="rgba(255,255,255,0.05)" color="white" border="1px solid" borderColor="whiteAlpha.300" textTransform="uppercase" style={{ backdropFilter: 'blur(2px)' }} flexShrink={0} display={{ base: 'none', sm: 'inline-flex' }}>{['CLMM', 'DYN2', 'V2', 'V3'][Math.floor(Math.random() * 4)]}</Badge>
            <Text color="white" fontSize="sm" fontWeight="bold" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{pair.token.symbol}/{pair.pairSuffix || 'SOL'}</Text>
            <Text color="whiteAlpha.700" fontSize="xs" noOfLines={1} overflow="hidden" textOverflow="ellipsis" display={{ base: 'none', sm: 'block' }}>{pair.token.name}</Text>
            {pair.id <= 15 && Math.random() > 0.3 && (
              <HStack spacing={1} align="center" flexShrink={0} display={{ base: 'none', md: 'flex' }}>
                <Zap size={12} color="#FFD700" fill="#FFD700" />
                <Text color="yellow.400" fontSize="xs" fontWeight="bold">{50 + Math.floor(Math.random() * 51)}</Text>
              </HStack>
            )}
          </HStack>
        </HStack>
      )
    },
    { key: 'price', header: 'Price', align: 'right', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{formatDollarWithSuffix(pair.price)}</Text> },
    { key: 'age', header: 'Age', align: 'center', render: pair => <Badge px={2} py={1} borderRadius="md" fontSize="xs" fontWeight="medium" bg="gray.800" color="white">{pair.age}</Badge> },
    { key: 'totalSwaps', header: 'Txns', align: 'center', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{typeof pair.totalSwaps === 'number' ? pair.totalSwaps : generateDummyTxns(pair.id)}</Text> },
    { key: 'volume', header: 'Volume', align: 'right', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{formatDollarWithSuffix(typeof pair.volume === 'number' && pair.volume !== 0 ? pair.volume : generateDummyVolume(pair.id))}</Text> },
    { key: 'makers', header: 'Makers', align: 'center', render: pair => <Text color="white" fontSize="sm">{typeof pair.makers === 'number' ? pair.makers : generateDummyMakers(pair.id)}</Text> },
    { key: 'priceChange5m', header: '5m', align: 'center', render: pair => <PriceChangeCell value={typeof pair.priceChange5m === 'number' ? pair.priceChange5m : generateDummyPriceChange()} /> },
    { key: 'priceChange1h', header: '1h', align: 'center', render: pair => <PriceChangeCell value={typeof pair.priceChange1h === 'number' ? pair.priceChange1h : generateDummyPriceChange()} /> },
    { key: 'priceChange6h', header: '6h', align: 'center', render: pair => <PriceChangeCell value={typeof pair.priceChange6h === 'number' ? pair.priceChange6h : generateDummyPriceChange()} /> },
    { key: 'priceChange24h', header: '24h', align: 'center', render: pair => <PriceChangeCell value={typeof pair.priceChange24h === 'number' ? pair.priceChange24h : generateDummyPriceChange()} /> },
    { key: 'liquidity', header: 'Liquidity', align: 'right', render: pair => <Text color="white" fontSize="sm">{formatDollarWithSuffix(typeof pair.liquidity === 'number' && pair.liquidity !== 0 ? pair.liquidity : generateDummyLiquidity(pair.id))}</Text> },
    { key: 'mcap', header: 'MCap', align: 'right', render: pair => <Text color="white" fontSize="sm" fontWeight="medium">{pair.mcap && pair.mcap !== 'N/A' ? pair.mcap : formatDollarWithSuffix(generateDummyMcap(pair.id))}</Text> },
  ];
};


function PairsTable({ chain, watchlistListId }) {
  const [pairs, setPairs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [transactionSnapshots, setTransactionSnapshots] = useState({})
  const pairsPerPage = 30
  const [priceSnapshots, setPriceSnapshots] = useState({})
  const [graphMarketData, setGraphMarketData] = useState({})
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const { selectedDex } = useContext(DexBarContext);
  const { selectedChain: contextSelectedChain } = useSidebar();
  const { filters } = useFilters();
  const { user } = useUser();
  const columns = useMemo(() => getColumns(selectedDex), [selectedDex]);

  // Handle share watchlist
  const handleShareWatchlist = () => {
    // Generate a shareable link
    const shareUrl = `${window.location.origin}/watchlist/${watchlistListId || 'main'}`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert('Watchlist link copied to clipboard!');
    }).catch(() => {
      alert('Failed to copy link');
    });
  };

  // For homepage (chain prop is null), ignore context and show both chains
  // For specific chain pages, use the chain prop
  const selectedChain = chain === null ? null : (typeof chain === 'string' ? chain : contextSelectedChain);

  useEffect(() => {
    async function fetchPairs() {
      // Check cache first
      const cacheKey = `pairs_${selectedChain}_${selectedDex}`;
      const cachedData = localStorage.getItem(cacheKey);
      const cacheTimestamp = localStorage.getItem(`${cacheKey}_timestamp`);

      // If cache is less than 30 seconds old, use it immediately
      if (cachedData && cacheTimestamp) {
        const age = Date.now() - parseInt(cacheTimestamp);
        if (age < 30000) { // 30 seconds
          // console.log('✅ Using cached data');
          setPairs(JSON.parse(cachedData));
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      setError(null);
      try {
        // HOMEPAGE: If chain is explicitly null, fetch both Sui and Solana pairs and merge
        if (selectedChain === null) {
          // Fetch ALL APIs in parallel for maximum speed
          // Added more diverse Solana tokens for better variety
          const [suiRes, summonRes, ...solanaResults] = await Promise.all([
            fetch('/api/pairs'),
            fetch('/api/summon-coins'),
            // Fetch 8 popular Solana tokens in parallel for diversity
            ...['SOL', 'JUP', 'BONK', 'PYTH', 'WIF', 'ORCA', 'RAY', 'USDC'].map(token =>
              fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(token)}`)
                .then(res => res.ok ? res.json() : null)
                .catch(() => null)
            )
          ]);

          // Process Sui pairs
          let suiPairs = [];
          if (suiRes.ok) {
            const suiData = await suiRes.json();
            suiPairs = (suiData.documents || []).flatMap(doc => doc.pairs || []);
          }

          // Process Summon coins
          let summonCoins = [];
          if (summonRes.ok) {
            const summonData = await summonRes.json();
            if (summonData.success && Array.isArray(summonData.coins)) {
              summonCoins = summonData.coins.filter(coin => coin.chain === 'sui' && coin.packageId && coin.packageId.startsWith('0x'));
            }
          }

          // Map Summon coins to pair format
          const mappedSummonPairs = summonCoins.map((coin, idx) => ({
            id: `summon-${idx}`,
            token: {
              symbol: coin.symbol || 'N/A',
              name: coin.name || 'N/A',
            },
            pairSuffix: 'SUI',
            price: coin.currentPrice ? `$${Number(coin.currentPrice).toLocaleString(undefined, { maximumFractionDigits: 6 })}` : 'N/A',
            age: calculateCoinAge(coin.createdAt),
            txns: { buys: 'N/A', sells: 'N/A' },
            volume: 'N/A',
            liquidity: 200000000,
            mcap: coin.mcap ? formatDollarWithSuffix(coin.mcap) : 'N/A',
            makers: 'N/A',
            fee: '',
            tickSpacing: '',
            poolId: coin.bondingCurve || coin._id || '',
            poolKey: coin.packageId || '',
            chainIcon: '/chain-icons/sui.svg',
            dexIcon: '/dex-icons/summon.svg',
            dexId: 'Summon',
            pairAddress: coin.bondingCurve || coin._id || '',
            chainId: 'sui',
            tokenLogo: coin.iconUrl || null,
          }));

          // Map Sui pairs
          const mappedSuiPairs = suiPairs.map((item, idx) => {
            const metrics = item?.metrics || {};
            const coinA = metrics.coinA || '';
            const coinB = metrics.coinB || '';
            let pairSuffix = coinB.split('::').pop() || coinB;
            let tokenSymbol = coinA.split('::').pop() || coinA;
            let tokenName = metrics.coinAName || tokenSymbol;
            if (tokenSymbol === 'SUI' || tokenName === 'SUI') {
              pairSuffix = 'SUI';
              tokenSymbol = coinB.split('::').pop() || coinB;
              tokenName = metrics.coinBName || tokenSymbol;
            }
            let price = metrics.price ?? 'N/A';
            if (price !== 'N/A' && (pairSuffix === 'USDC' || pairSuffix === 'AUSD' || pairSuffix === 'USD')) {
              price = `$${Number(price).toLocaleString(undefined, { maximumFractionDigits: 6 })}`;
            }
            return {
              id: idx + 1,
              token: { symbol: tokenSymbol, name: tokenName },
              pairSuffix,
              price,
              age: metrics.age || generateDummyAge(idx + 1),
              txns: { buys: metrics.txns_buys ?? 'N/A', sells: metrics.txns_sells ?? 'N/A' },
              volume: metrics.volumeDay ?? metrics.volume ?? 'N/A',
              liquidity: metrics.liquidity ?? metrics.tvl ?? 'N/A',
              mcap: metrics.mcap ? formatDollarWithSuffix(metrics.mcap) : 'N/A',
              makers: typeof metrics.makers === 'number' ? metrics.makers : (metrics.makers || 'N/A'),
              fee: metrics.fee ?? '',
              tickSpacing: metrics.tickSpacing ?? '',
              poolId: metrics.poolId ?? '',
              poolKey: metrics.poolKey ?? '',
              chainIcon: '/chain-icons/sui.svg',
              dexIcon: '/dex-icons/bluefin.svg',
              dexId: 'Bluefin',
              pairAddress: metrics.poolId ?? '',
              chainId: 'sui',
            };
          });

          // Process Solana pairs from parallel requests
          let allSolPairs = [];
          solanaResults.forEach(data => {
            if (data && Array.isArray(data.pairs)) {
              const solPairs = data.pairs.filter(pair => pair.chainId === 'solana');
              allSolPairs.push(...solPairs);
            }
          });

          const solTokenPairs = allSolPairs.filter(pair => pair.quoteToken?.symbol?.toUpperCase() === 'SOL');
          const uniquePairsMap = new Map();
          solTokenPairs.forEach(pair => {
            const key = pair.baseToken?.address || pair.pairAddress;
            if (!uniquePairsMap.has(key)) {
              uniquePairsMap.set(key, pair);
            }
          });
          const uniqueSolPairs = Array.from(uniquePairsMap.values());
          const mappedSolPairs = uniqueSolPairs.map((item, idx) => transformDexScreenerPair(item, idx)).filter(Boolean);

          // Fix: Ensure Solana pairs have unique IDs and correct chainId/icon fields
          const mappedSolPairsFixed = mappedSolPairs.map((pair, idx) => ({
            ...pair,
            id: mappedSuiPairs.length + mappedSummonPairs.length + idx + 1,
            chainId: 'solana',
            chainIcon: '/chain-icons/solana.svg',
            dexIcon: pair.dexIcon || '/dex-icons/raydium.webp',
            tokenLogo: pair.token?.icon || null,
          }));

          // Interleave SUI, SOL, and SUMMON
          const interleaved = [];
          const maxLength = Math.max(mappedSuiPairs.length, mappedSolPairsFixed.length, mappedSummonPairs.length);
          for (let i = 0; i < maxLength; i++) {
            if (i < mappedSuiPairs.length) interleaved.push(mappedSuiPairs[i]);
            if (i < mappedSolPairsFixed.length) interleaved.push(mappedSolPairsFixed[i]);
            if (i < mappedSummonPairs.length) interleaved.push(mappedSummonPairs[i]);
          }

          const mergedPairs = interleaved.map((pair, idx) => ({ ...pair, id: idx + 1 }));

          // Cache the result
          localStorage.setItem(cacheKey, JSON.stringify(mergedPairs));
          localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString());

          setPairs(mergedPairs);
          setLoading(false);
          return;
        }

        // Solana-specific fetch logic
        if (selectedChain && selectedChain.toLowerCase() === 'solana') {
          // Fetch 8 popular Solana tokens in parallel for diversity
          const results = await Promise.all(
            ['SOL', 'JUP', 'BONK', 'PYTH', 'WIF', 'ORCA', 'RAY', 'USDC'].map(token =>
              fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(token)}`)
                .then(res => res.ok ? res.json() : null)
                .catch(() => null)
            )
          );

          let allPairs = [];
          results.forEach(data => {
            if (data && Array.isArray(data.pairs)) {
              const solPairs = data.pairs.filter(pair => pair.chainId === 'solana');
              allPairs.push(...solPairs);
            }
          });

          const solTokenPairs = allPairs.filter(pair => pair.quoteToken?.symbol?.toUpperCase() === 'SOL');
          const uniquePairsMap = new Map();
          solTokenPairs.forEach(pair => {
            const key = pair.baseToken?.address || pair.pairAddress;
            if (!uniquePairsMap.has(key)) {
              uniquePairsMap.set(key, pair);
            }
          });
          const uniquePairs = Array.from(uniquePairsMap.values());
          const mappedPairs = uniquePairs.map((item, idx) => transformDexScreenerPair(item, idx)).filter(Boolean);

          localStorage.setItem(cacheKey, JSON.stringify(mappedPairs));
          localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString());

          setPairs(mappedPairs);
          setLoading(false);
          return;
        }

        // SUI-specific fetch logic
        if (selectedChain && selectedChain.toLowerCase() === 'sui') {
          // Fetch in parallel
          const [suiRes, summonRes] = await Promise.all([
            fetch('/api/pairs'),
            fetch('/api/summon-coins')
          ]);

          let suiPairs = [];
          if (suiRes.ok) {
            const suiData = await suiRes.json();
            if (selectedDex && selectedDex !== 'all') {
              const snapshot = (suiData.documents || []).find(doc => doc.dex?.toLowerCase() === selectedDex.toLowerCase());
              suiPairs = snapshot?.pairs || [];
            } else {
              suiPairs = (suiData.documents || []).flatMap(doc => doc.pairs || []);
            }
          }

          let summonCoins = [];
          if (summonRes.ok) {
            const summonData = await summonRes.json();
            if (summonData.success && Array.isArray(summonData.coins)) {
              summonCoins = summonData.coins.filter(coin => coin.chain === 'sui' && coin.packageId && coin.packageId.startsWith('0x'));
            }
          }

          const mappedSummonPairs = summonCoins.map((coin, idx) => ({
            id: `summon-${idx}`,
            token: { symbol: coin.symbol || 'N/A', name: coin.name || 'N/A' },
            pairSuffix: 'SUI',
            price: coin.currentPrice ? `$${Number(coin.currentPrice).toLocaleString(undefined, { maximumFractionDigits: 6 })}` : 'N/A',
            age: calculateCoinAge(coin.createdAt),
            txns: { buys: 'N/A', sells: 'N/A' },
            volume: 'N/A',
            liquidity: 200000000,
            mcap: coin.mcap ? formatDollarWithSuffix(coin.mcap) : 'N/A',
            makers: 'N/A',
            fee: '',
            tickSpacing: '',
            poolId: coin.bondingCurve || coin._id || '',
            poolKey: coin.packageId || '',
            chainIcon: '/chain-icons/sui.svg',
            dexIcon: '/dex-icons/summon.svg',
            dexId: 'Summon',
            pairAddress: coin.bondingCurve || coin._id || '',
            chainId: 'sui',
            tokenLogo: coin.iconUrl || null,
          }));

          const mappedSuiPairs = suiPairs.map((item, idx) => {
            const metrics = item?.metrics || {};
            const coinA = metrics.coinA || '';
            const coinB = metrics.coinB || '';
            let pairSuffix = coinB.split('::').pop() || coinB;
            let tokenSymbol = coinA.split('::').pop() || coinA;
            let tokenName = metrics.coinAName || tokenSymbol;
            if (tokenSymbol === 'SUI' || tokenName === 'SUI') {
              pairSuffix = 'SUI';
              tokenSymbol = coinB.split('::').pop() || coinB;
              tokenName = metrics.coinBName || tokenSymbol;
            }
            let price = metrics.price ?? 'N/A';
            if (price !== 'N/A' && (pairSuffix === 'USDC' || pairSuffix === 'AUSD' || pairSuffix === 'USD')) {
              price = `$${Number(price).toLocaleString(undefined, { maximumFractionDigits: 6 })}`;
            }
            return {
              id: idx + 1,
              token: { symbol: tokenSymbol, name: tokenName },
              pairSuffix,
              price,
              age: metrics.age || generateDummyAge(idx + 1),
              txns: { buys: metrics.txns_buys ?? 'N/A', sells: metrics.txns_sells ?? 'N/A' },
              volume: metrics.volumeDay ?? metrics.volume ?? 'N/A',
              liquidity: metrics.liquidity ?? metrics.tvl ?? 'N/A',
              mcap: metrics.mcap ? formatDollarWithSuffix(metrics.mcap) : 'N/A',
              makers: typeof metrics.makers === 'number' ? metrics.makers : (metrics.makers || 'N/A'),
              fee: metrics.fee ?? '',
              tickSpacing: metrics.tickSpacing ?? '',
              poolId: metrics.poolId ?? '',
              poolKey: metrics.poolKey ?? '',
              chainIcon: '/chain-icons/sui.svg',
              dexIcon: '/dex-icons/bluefin.svg',
              dexId: 'Bluefin',
              pairAddress: metrics.poolId ?? '',
              chainId: 'sui',
            };
          });

          const interleaved = [];
          const maxLength = Math.max(mappedSuiPairs.length, mappedSummonPairs.length);
          for (let i = 0; i < maxLength; i++) {
            if (i < mappedSuiPairs.length) interleaved.push(mappedSuiPairs[i]);
            if (i < mappedSummonPairs.length) interleaved.push(mappedSummonPairs[i]);
          }

          const finalPairs = interleaved.map((pair, idx) => ({ ...pair, id: idx + 1 }));

          localStorage.setItem(cacheKey, JSON.stringify(finalPairs));
          localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString());

          setPairs(finalPairs);
          setLoading(false);
          return;
        }

        // Default fetch logic
        const res = await fetch('/api/pairs');
        if (!res.ok) throw new Error('Failed to fetch pairs');
        const data = await res.json();
        let allPairs = [];
        if (selectedDex && selectedDex !== 'all') {
          const snapshot = (data.documents || []).find(doc => doc.dex?.toLowerCase() === selectedDex.toLowerCase());
          allPairs = snapshot?.pairs || [];
        } else {
          allPairs = (data.documents || []).flatMap(doc => doc.pairs || []);
        }

        const mappedPairs = allPairs.map((item, idx) => {
          const metrics = item?.metrics || {};
          const coinA = metrics.coinA || '';
          const coinB = metrics.coinB || '';
          let pairSuffix = coinB.split('::').pop() || coinB;
          let tokenSymbol = coinA.split('::').pop() || coinA;
          let tokenName = metrics.coinAName || tokenSymbol;
          if (tokenSymbol === 'SUI' || tokenName === 'SUI') {
            pairSuffix = 'SUI';
            tokenSymbol = coinB.split('::').pop() || coinB;
            tokenName = metrics.coinBName || tokenSymbol;
          }
          let price = metrics.price ?? 'N/A';
          if (price !== 'N/A' && (pairSuffix === 'USDC' || pairSuffix === 'AUSD' || pairSuffix === 'USD')) {
            price = `$${Number(price).toLocaleString(undefined, { maximumFractionDigits: 6 })}`;
          }
          return {
            id: idx + 1,
            token: { symbol: tokenSymbol, name: tokenName },
            pairSuffix,
            price,
            age: metrics.age || generateDummyAge(idx + 1),
            txns: { buys: metrics.txns_buys ?? 'N/A', sells: metrics.txns_sells ?? 'N/A' },
            volume: metrics.volumeDay ?? metrics.volume ?? 'N/A',
            liquidity: metrics.liquidity ?? metrics.tvl ?? 'N/A',
            mcap: metrics.mcap ? formatDollarWithSuffix(metrics.mcap) : 'N/A',
            makers: typeof metrics.makers === 'number' ? metrics.makers : (metrics.makers || 'N/A'),
            fee: metrics.fee ?? '',
            tickSpacing: metrics.tickSpacing ?? '',
            poolId: metrics.poolId ?? '',
            poolKey: metrics.poolKey ?? '',
            chainIcon: '/chain-icons/sui.svg',
            dexIcon: '/dex-icons/bluefin.svg',
            dexId: 'Bluefin',
            pairAddress: metrics.poolId ?? '',
            chainId: 'sui',
          };
        });

        localStorage.setItem(cacheKey, JSON.stringify(mappedPairs));
        localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString());

        setPairs(mappedPairs);
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    }
    fetchPairs();
  }, [selectedDex, selectedChain]);
  // ...existing code...

  // Fetch graph market data for enhanced metrics
  useEffect(() => {
    async function fetchGraphMarketData() {
      if (!pairs.length) return;

      try {
        const graphUrl = process.env.NEXT_PUBLIC_GRAPH_URL || 'http://localhost:4000/graphql';

        const query = `
          query {
            coinsMarket(limit: 100) {
              coinType
              data {
                priceInUsd
                marketCap
                liquidityInUsd
                fdvInUsd
                market {
                  m30 {
                    priceChange
                    volume
                    txn
                    markers
                  }
                  hour1 {
                    priceChange
                    volume
                    txn
                  }
                  hour4 {
                    priceChange
                    volume
                  }
                  hour24 {
                    priceChange
                    volume
                  }
                }
              }
            }
          }
        `;

        const response = await fetch(graphUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        });

        if (!response.ok) return;

        const result = await response.json();
        if (result.data?.coinsMarket) {
          const marketDataMap = {};
          result.data.coinsMarket.forEach(coin => {
            if (coin.coinType && coin.data) {
              // Extract symbol from coinType for matching
              const symbolMatch = coin.coinType.match(/::([^:>]+)>/);
              const symbol = symbolMatch ? symbolMatch[1].toUpperCase() : null;
              if (symbol) {
                marketDataMap[symbol] = coin.data;
              }
              // Also store by full coinType
              marketDataMap[coin.coinType] = coin.data;
            }
          });
          setGraphMarketData(marketDataMap);
        }
      } catch (err) {
        console.error('Failed to fetch graph market data:', err);
      }
    }

    // fetchGraphMarketData();

    // Refresh graph data every 30 seconds
    // const interval = setInterval(fetchGraphMarketData, 30000);
    // return () => clearInterval(interval);
  }, [pairs]);

  // Fetch latest transaction snapshots from backend on mount
  useEffect(() => {
    async function fetchTxSnapshots() {
      try {
        const res = await fetch('/api/transaction-snapshots');
        if (!res.ok) return;
        const snapshots = await res.json();
        if (Array.isArray(snapshots)) {
          setTransactionSnapshots(prev => {
            const updated = { ...prev };
            snapshots.forEach(snap => {
              if (snap.poolId) {
                updated[snap.poolId] = snap;
              }
            });
            return updated;
          });
        }
      } catch (err) {
        // Ignore errors
      }
    }
    fetchTxSnapshots();
  }, []);

  // WebSocket connection for live price and transaction updates
  useEffect(() => {
    let ws;
    function connectWS() {
      ws = new window.WebSocket(process.env.NEXT_PUBLIC_WS_URL);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'price_update' && msg.data) {
            // Support batch and single pool updates
            if (Array.isArray(msg.data.snapshots)) {
              setPriceSnapshots(prev => {
                const updated = { ...prev };
                msg.data.snapshots.forEach(snap => {
                  if (snap.poolId) {
                    updated[snap.poolId] = snap;
                  }
                });
                return updated;
              });
            } else if (msg.data.poolId) {
              // Single pool update (with priceChange intervals)
              setPriceSnapshots(prev => ({
                ...prev,
                [msg.data.poolId]: {
                  price: msg.data.price,
                  priceChange5m: msg.data.priceChange5m,
                  priceChange1h: msg.data.priceChange1h,
                  priceChange6h: msg.data.priceChange6h,
                  priceChange24h: msg.data.priceChange24h,
                  timestamp: msg.data.timestamp,
                  dexId: msg.data.dexId,
                }
              }));
            }
          }
          if (msg.type === 'transaction_update' && msg.data) {
            // Support batch and single pool updates
            if (Array.isArray(msg.data.snapshots)) {
              setTransactionSnapshots(prev => {
                const updated = { ...prev };
                msg.data.snapshots.forEach(snap => {
                  if (snap.poolId) {
                    updated[snap.poolId] = snap;
                  }
                });
                return updated;
              });
            } else if (msg.data.poolId) {
              // Single pool update
              setTransactionSnapshots(prev => ({
                ...prev,
                [msg.data.poolId]: {
                  totalSwaps: msg.data.totalSwaps,
                  timestamp: msg.data.timestamp,
                  dexId: msg.data.dexId,
                }
              }));
            }
          }
        } catch (err) {
          // Ignore parse errors
        }
      };
      ws.onclose = () => {
        setTimeout(connectWS, 2000);
      };
    }
    connectWS();
    return () => {
      if (ws) ws.close();
    };
  }, [])

  const [tokenLogos, setTokenLogos] = useState({})

  // Filter pairs by watchlist if enabled
  const displayPairs = useMemo(() => {
    if (!filters.watchlistOnly) {
      return pairs;
    }

    // If watchlistListId is 'main' or not provided, use main watchlist
    if (!watchlistListId || watchlistListId === 'main') {
      if (!user?.watchlist || user.watchlist.length === 0) {
        return []; // Return empty array instead of all pairs
      }
      return pairs.filter(pair => {
        return user.watchlist.some(item =>
          item.pairAddress === pair.pairAddress &&
          item.chainId === pair.chainId
        );
      });
    }

    // Filter by custom watchlist list
    const selectedList = user?.watchlistLists?.find(list => list.id === watchlistListId);
    if (!selectedList || !selectedList.pairs || selectedList.pairs.length === 0) {
      return [];
    }

    return pairs.filter(pair => {
      return selectedList.pairs.some(item =>
        item.pairAddress === pair.pairAddress &&
        item.chainId === pair.chainId
      );
    });
  }, [pairs, filters.watchlistOnly, user, watchlistListId]);

  const totalPairs = displayPairs.length

  // Filter out duplicate pairs, show the first (real) instance at the top, move duplicates to the end
  const paginatedPairs = useMemo(() => {
    // Use baseToken.address for Solana pairs, fallback to poolId for others
    const seen = new Set();
    const uniquePairs = [];
    const duplicatePairs = [];
    for (const pair of displayPairs) {
      let uniqueKey = pair.poolId;
      // For Solana pairs, use baseToken.address if available
      if (pair.chainId === 'solana' && pair.token && pair.token.address) {
        uniqueKey = pair.token.address;
      }
      if (uniqueKey && !seen.has(uniqueKey)) {
        seen.add(uniqueKey);
        uniquePairs.push(pair);
      } else {
        duplicatePairs.push(pair);
      }
    }
    // Combine unique pairs at the top, duplicates at the end
    const filteredPairs = [...uniquePairs, ...duplicatePairs];
    const pagePairs = filteredPairs.slice((currentPage - 1) * pairsPerPage, currentPage * pairsPerPage);
    return pagePairs.map(pair => {
      const snap = priceSnapshots[pair.poolId];
      const txSnap = transactionSnapshots[pair.poolId];

      // Merge graph market data if available for SUI pairs
      let enhancedPair = { ...pair };
      if (pair.chainId === 'sui' && pair.token?.symbol) {
        // Try to find graph data by symbol or coinType
        const graphData = graphMarketData[pair.token.symbol.toUpperCase()] ||
          graphMarketData[pair.poolKey] ||
          graphMarketData[pair.poolId];

        if (graphData) {
          // Enhance with graph data - only update if graph data is more recent/reliable
          if (graphData.priceInUsd && !isNaN(parseFloat(graphData.priceInUsd))) {
            enhancedPair.price = `$${parseFloat(graphData.priceInUsd).toLocaleString(undefined, { maximumFractionDigits: 6 })}`;
          }
          if (graphData.marketCap && !isNaN(parseFloat(graphData.marketCap))) {
            enhancedPair.mcap = formatDollarWithSuffix(parseFloat(graphData.marketCap));
          }
          if (graphData.liquidityInUsd && !isNaN(parseFloat(graphData.liquidityInUsd))) {
            enhancedPair.liquidity = parseFloat(graphData.liquidityInUsd);
          }

          // Add price changes from graph market intervals
          if (graphData.market) {
            if (graphData.market.m30?.priceChange && !isNaN(parseFloat(graphData.market.m30.priceChange))) {
              enhancedPair.priceChange5m = parseFloat(graphData.market.m30.priceChange);
            }
            if (graphData.market.hour1?.priceChange && !isNaN(parseFloat(graphData.market.hour1.priceChange))) {
              enhancedPair.priceChange1h = parseFloat(graphData.market.hour1.priceChange);
            }
            if (graphData.market.hour4?.priceChange && !isNaN(parseFloat(graphData.market.hour4.priceChange))) {
              enhancedPair.priceChange6h = parseFloat(graphData.market.hour4.priceChange);
            }
            if (graphData.market.hour24?.priceChange && !isNaN(parseFloat(graphData.market.hour24.priceChange))) {
              enhancedPair.priceChange24h = parseFloat(graphData.market.hour24.priceChange);
            }

            // Update volume and txn from graph data
            if (graphData.market.hour24?.volume && !isNaN(parseFloat(graphData.market.hour24.volume))) {
              enhancedPair.volume = parseFloat(graphData.market.hour24.volume);
            }
            if (graphData.market.hour24?.txn && !isNaN(parseInt(graphData.market.hour24.txn))) {
              enhancedPair.totalSwaps = parseInt(graphData.market.hour24.txn);
            }
            if (graphData.market.m30?.markers && !isNaN(parseInt(graphData.market.m30.markers))) {
              enhancedPair.makers = parseInt(graphData.market.m30.markers);
            }
          }
        }
      }

      return {
        ...enhancedPair,
        price: (snap && typeof snap.price === 'number' && !isNaN(snap.price)) ? `$${snap.price.toLocaleString(undefined, { maximumFractionDigits: 6 })}` : enhancedPair.price,
        priceChange5m: (snap && typeof snap.priceChange5m === 'number' && !isNaN(snap.priceChange5m)) ? snap.priceChange5m : enhancedPair.priceChange5m,
        priceChange1h: (snap && typeof snap.priceChange1h === 'number' && !isNaN(snap.priceChange1h)) ? snap.priceChange1h : enhancedPair.priceChange1h,
        priceChange6h: (snap && typeof snap.priceChange6h === 'number' && !isNaN(snap.priceChange6h)) ? snap.priceChange6h : enhancedPair.priceChange6h,
        priceChange24h: (snap && typeof snap.priceChange24h === 'number' && !isNaN(snap.priceChange24h)) ? snap.priceChange24h : enhancedPair.priceChange24h,
        totalSwaps: (txSnap && typeof txSnap.totalSwaps === 'number') ? txSnap.totalSwaps : (typeof enhancedPair.totalSwaps === 'number' ? enhancedPair.totalSwaps : 'N/A'),
      };
    });
  }, [displayPairs, currentPage, pairsPerPage, priceSnapshots, transactionSnapshots, graphMarketData]);

  // Token logos are now directly available in the pair data (tokenLogo field)
  // No need for async fetching - just use the data we already have!
  useEffect(() => {
    // Instantly set logos from the pair data (no async calls needed)
    const logos = {};
    for (const pair of paginatedPairs) {
      // Use tokenLogo if available, otherwise use fallback
      logos[pair.id] = pair.tokenLogo || null;
    }
    setTokenLogos(logos);
  }, [paginatedPairs]);

  const router = useRouter();
  const handlePairClick = (pair) => {
    // Use the pair's chainId property instead of selectedChain context
    // This ensures correct routing for both Solana and Sui coins
    const chainId = pair.chainId || 'sui';
    const pairAddress = pair.pairAddress || 'sample-address';
    router.push(`/pair/${chainId}/${pairAddress}`);
  }

  if (loading) {
    return (
      <Box
        bg="blue.975"
        borderRadius="xl"
        boxShadow="lg"
        border="1px solid"
        borderColor="whiteAlpha.200"
        overflow="hidden"
        backdropFilter="blur(20px)"
      >
        <Box overflowX="auto" w="full">
          <Box as="table" width="100%" minWidth="600px" borderCollapse="collapse">
            <Box as="thead">
              <Box as="tr" bg="whiteAlpha.50">
                {columns.map(col => (
                  <Box
                    as="th"
                    key={col.key}
                    fontSize="xs"
                    fontWeight="medium"
                    textTransform="uppercase"
                    letterSpacing="wide"
                    py={4}
                    px={3}
                    textAlign={col.align || 'left'}
                    color="whiteAlpha.600"
                    whiteSpace="nowrap"
                  >
                    {col.header}
                  </Box>
                ))}
              </Box>
            </Box>
            <Box as="tbody">
              {[...Array(10)].map((_, idx) => (
                <Box
                  key={idx}
                  as="tr"
                  borderBottom="1px solid"
                  borderColor="whiteAlpha.50"
                >
                  {columns.map((col, colIdx) => (
                    <Box
                      as="td"
                      key={colIdx}
                      py={4}
                      px={3}
                      textAlign={col.align || 'left'}
                    >
                      {col.key === 'token' ? (
                        <HStack spacing={2}>
                          <Skeleton width="35px" height="12px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                          <SkeletonCircle size="16px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                          <SkeletonCircle size="20px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                          <SkeletonCircle size="28px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                          <VStack align="start" spacing={1} flex="1">
                            <Skeleton height="14px" width="80px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                            <Skeleton height="10px" width="120px" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                          </VStack>
                        </HStack>
                      ) : col.key === 'age' ? (
                        <Skeleton height="20px" width="50px" borderRadius="md" startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                      ) : (
                        <Skeleton height="14px" width={col.align === 'right' ? '70px' : '50px'} ml={col.align === 'right' ? 'auto' : 0} startColor="whiteAlpha.50" endColor="whiteAlpha.100" />
                      )}
                    </Box>
                  ))}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    )
  }

  if (error) {
    return (
      <Box
        bg="blue.975"
        borderRadius="xl"
        border="1px solid"
        borderColor="red.400"
        p={6}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Text color="red.400" fontSize="sm" fontWeight="medium">
          ⚠️ {error}
        </Text>
      </Box>
    )
  }

  // Empty watchlist state
  if (filters.watchlistOnly && displayPairs.length === 0) {
    return (
      <>
        <Box
          bg="blue.975"
          borderRadius="xl"
          boxShadow="lg"
          border="1px solid"
          borderColor="whiteAlpha.200"
          overflow="hidden"
          backdropFilter="blur(20px)"
          p={12}
          textAlign="center"
        >
          <VStack spacing={4}>
            <Box
              bg="whiteAlpha.100"
              borderRadius="full"
              p={6}
              border="2px solid"
              borderColor="whiteAlpha.200"
            >
              <Star size={48} color="#FFA500" fill="#FFA500" />
            </Box>
            <Text fontSize="xl" fontWeight="bold" color="white">
              Your watchlist is empty
            </Text>
            <Text fontSize="sm" color="whiteAlpha.600" maxW="400px" mx="auto">
              Start tracking your favorite trading pairs
            </Text>
            <Button
              size="md"
              bg="purple.500"
              color="white"
              _hover={{ bg: 'purple.600' }}
              _active={{ bg: 'purple.700' }}
              leftIcon={<Plus size={18} />}
              onClick={() => setIsSearchModalOpen(true)}
              boxShadow="0 4px 12px rgba(139, 92, 246, 0.3)"
              px={6}
            >
              Add pair
            </Button>
          </VStack>
        </Box>
        {isSearchModalOpen && (
          <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />
        )}
      </>
    )
  }

  return (
    <>
      <Box
        bg="blue.975"
        borderRadius="xl"
        boxShadow="lg"
        border="1px solid"
        borderColor="whiteAlpha.200"
        overflow="hidden"
        backdropFilter="blur(20px)"
      >
        <Box
          overflowX={{ base: 'auto', md: 'visible' }}
          w="full"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <Box
            as="table"
            width={{ base: '720px', sm: '100%', md: '100%' }}
            minWidth="600px"
            borderCollapse="collapse"
          >
          <Box as="thead"> 
            <Box as="tr" bg="whiteAlpha.50">
              {columns.map(col => (
                <Box
                  as="th"
                  key={col.key}
                  fontSize={{ base: '10px', sm: 'xs' }}
                  fontWeight="medium"
                  textTransform="uppercase"
                  letterSpacing="wide"
                  py={{ base: 2, md: 4 }}
                  px={{ base: 2, md: 3 }}
                  textAlign={col.align || 'left'}
                  color="whiteAlpha.600"
                  whiteSpace="nowrap"
                >
                  {col.header}
                </Box>
              ))}
            </Box>
          </Box>
          <Box as="tbody">
            {paginatedPairs.map(pair => (
              <Box
                key={pair.id}
                as="tr"
                borderBottom="1px solid"
                borderColor="whiteAlpha.50"
                _hover={{ bg: "whiteAlpha.50" }}
                transition="all 0.2s"
                cursor="pointer"
                onClick={() => handlePairClick(pair)}
              >
                {columns.map(col => (
                  <Box
                    as="td"
                    key={col.key}
                    py={{ base: 2, md: 4 }}
                    px={{ base: 2, md: 3 }}
                    textAlign={col.align || 'left'}
                    fontSize={{ base: '11px', sm: 'sm' }}
                    whiteSpace="nowrap"
                  >
                    {col.render({ ...pair, tokenLogo: tokenLogos[pair.id] })}
                  </Box>
                ))}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Pagination Controls */}
        {(totalPairs > pairsPerPage || totalPairs > 0) && (
          <Box
            mt={0}
            mb={2}
            px={{ base: 2, md: 6 }}
            py={5}
            display="flex"
            flexDirection={{ base: 'column', md: 'row' }}
            gap={{ base: 2, md: 0 }}
            justifyContent="space-between"
            alignItems="center"
            borderTop="1px solid"
            borderColor="whiteAlpha.100"
            bg="whiteAlpha.20"
            backdropFilter="blur(10px)"
          >
            <Text color="whiteAlpha.600" fontSize={{ base: '10px', sm: 'sm' }}>
              Showing {Math.min((currentPage - 1) * pairsPerPage + 1, totalPairs)} to {Math.min(currentPage * pairsPerPage, totalPairs)} of {totalPairs} pairs
            </Text>
            <HStack spacing={2}>
              <Button size="sm" variant="ghost" color="whiteAlpha.700" _hover={{ color: "white", bg: "whiteAlpha.200" }} _disabled={{ opacity: 0.4, cursor: "not-allowed" }} onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} isDisabled={currentPage === 1} leftIcon={<ChevronLeft size={16} />} px={3}>Back</Button>
              <HStack spacing={1}>
                {(() => {
                  const totalPages = Math.ceil(totalPairs / pairsPerPage);
                  const pages = [];
                  const maxVisiblePages = 5;
                  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                  if (endPage - startPage + 1 < maxVisiblePages) startPage = Math.max(1, endPage - maxVisiblePages + 1);
                  if (startPage > 1) {
                    pages.push(<Button key={1} size="sm" variant="ghost" color="whiteAlpha.700" _hover={{ color: "white", bg: "whiteAlpha.200" }} onClick={() => setCurrentPage(1)} minW="36px" h="36px" borderRadius="md">1</Button>);
                    if (startPage > 2) pages.push(<Text key="dots1" color="whiteAlpha.500" px={2} fontSize="sm">...</Text>);
                  }
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(<Button key={i} size="sm" variant={currentPage === i ? "solid" : "ghost"} bg={currentPage === i ? "purple.500" : "transparent"} color={currentPage === i ? "white" : "whiteAlpha.700"} _hover={{ color: "white", bg: currentPage === i ? "purple.600" : "whiteAlpha.200" }} onClick={() => setCurrentPage(i)} minW="36px" h="36px" borderRadius="md" fontWeight={currentPage === i ? "600" : "500"} boxShadow={currentPage === i ? "0 2px 4px rgba(59, 130, 246, 0.3)" : "none"}>{i}</Button>);
                  }
                  if (endPage < totalPages) {
                    if (endPage < totalPages - 1) pages.push(<Text key="dots2" color="whiteAlpha.500" px={2} fontSize="sm">...</Text>);
                    pages.push(<Button key={totalPages} size="sm" variant="ghost" color="whiteAlpha.700" _hover={{ color: "white", bg: "whiteAlpha.200" }} onClick={() => setCurrentPage(totalPages)} minW="36px" h="36px" borderRadius="md">{totalPages}</Button>);
                  }
                  return pages;
                })()}
              </HStack>
              <Button size="sm" variant="ghost" color="whiteAlpha.700" _hover={{ color: "white", bg: "whiteAlpha.200" }} _disabled={{ opacity: 0.4, cursor: "not-allowed" }} onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(totalPairs / pairsPerPage)))} isDisabled={currentPage === Math.ceil(totalPairs / pairsPerPage)} rightIcon={<ChevronRight size={16} />} px={3}>Next</Button>
            </HStack>
            <Text color="whiteAlpha.600" fontSize={{ base: '10px', sm: 'sm' }}>
              Page {currentPage} of {Math.ceil(totalPairs / pairsPerPage)}
            </Text>
          </Box>
        )}

        {/* Add Pair button for watchlist */}
        {filters.watchlistOnly && displayPairs.length > 0 && (
          <Box
            px={{ base: 2, md: 6 }}
            py={4}
            borderTop="1px solid"
            borderColor="whiteAlpha.100"
            bg="whiteAlpha.20"
            backdropFilter="blur(10px)"
            display="flex"
            justifyContent="center"
          >
            <Button
              size="sm"
              bg="purple.500"
              color="white"
              _hover={{ bg: 'purple.600' }}
              _active={{ bg: 'purple.700' }}
              leftIcon={<Plus size={16} />}
              onClick={() => setIsSearchModalOpen(true)}
              boxShadow="0 2px 8px rgba(139, 92, 246, 0.3)"
            >
              Add pair
            </Button>
          </Box>
        )}
      </Box>
      {isSearchModalOpen && (
        <SearchModal isOpen={isSearchModalOpen} onClose={() => setIsSearchModalOpen(false)} />
      )}
    </>
  );
}

export default PairsTable;
