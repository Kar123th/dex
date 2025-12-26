"use client"

import React, { useState, useEffect } from 'react';
import {
    Box,
    VStack,
    HStack,
    Text,
    Input,
    Button,
    Image,
    Badge,
    Flex,
    Grid,
    Spinner,
    Icon,
} from '@chakra-ui/react';
import { Search, X, EraserIcon } from 'lucide-react';
import { FaGlobe, FaTelegramPlane } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { useRouter } from 'next/navigation';

const SearchModal = ({ isOpen, onClose }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('history');
    const [allTokens, setAllTokens] = useState([]);
    const [filteredTokens, setFilteredTokens] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedBoostedFilter, setSelectedBoostedFilter] = useState(null);
    const [searchHistory, setSearchHistory] = useState([]);
    const router = useRouter();

    // Handle Escape key to close modal
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            // Prevent body scroll when modal is open
            document.body.style.overflow = 'hidden';
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    // Load search history from localStorage on mount
    useEffect(() => {
        const savedHistory = localStorage.getItem('tokenSearchHistory');
        if (savedHistory) {
            try {
                setSearchHistory(JSON.parse(savedHistory));
            } catch (e) {
                console.error('Failed to parse search history:', e);
            }
        }
    }, []);

    // Save search history to localStorage whenever it changes
    const saveToHistory = (token) => {
        setSearchHistory(prev => {
            // Remove if already exists
            const filtered = prev.filter(t => t.pairAddress !== token.pairAddress);
            // Add to beginning
            const newHistory = [token, ...filtered].slice(0, 15); // Keep only last 15
            // Save to localStorage
            localStorage.setItem('tokenSearchHistory', JSON.stringify(newHistory));
            return newHistory;
        });
    };

    // Clear all history
    const clearHistory = () => {
        setSearchHistory([]);
        localStorage.removeItem('tokenSearchHistory');
    };

    // Boosted token filters
    const boostedFilters = [
        { id: 'pepe', label: 'PEPE', icon: '🐸', value: 100 },
        { id: 'nyan', label: 'NYAN', icon: '🐱', value: 50 },
        { id: 'terms', label: 'terms', icon: '📜', value: 100 },
        { id: 'thankful', label: 'Thankful', icon: '🙏', value: 10 },
        { id: 'moon', label: 'MOON', icon: '🌙', value: 500 },
        { id: 'wojak', label: 'wojak', icon: '😢', value: 10 },
        { id: 'pepeelm', label: 'pepeelm', icon: '🎩', value: 10 },
    ];

    // Fetch all tokens on mount
    useEffect(() => {
        if (isOpen) {
            fetchAllTokens();
        }
    }, [isOpen]);

    // Filter tokens based on search query (case-insensitive)
    useEffect(() => {
        if (!searchQuery.trim()) {
            // Show tokens in interleaved order (don't sort by date to preserve SUI/Solana mix)
            setFilteredTokens(allTokens.slice(0, 50)); // Show first 50 tokens
        } else {
            // Case-insensitive search
            const query = searchQuery.toLowerCase();
            const filtered = allTokens.filter(token => {
                const symbol = (token.symbol || token.baseToken?.symbol || '').toLowerCase();
                const name = (token.name || token.baseToken?.name || '').toLowerCase();
                return symbol.includes(query) || name.includes(query);
            });
            setFilteredTokens(filtered);
        }
    }, [searchQuery, allTokens]);

    const fetchAllTokens = async () => {
        // Check cache first - with version to force refresh when logic changes
        const cacheKey = 'search_modal_tokens_v5'; // v5: 3-way interleaving (SUI, Summon, Solana)
        const cachedData = localStorage.getItem(cacheKey);
        const cacheTimestamp = localStorage.getItem(`${cacheKey}_timestamp`);

        // If cache is less than 30 seconds old, use it immediately
        if (cachedData && cacheTimestamp) {
            const age = Date.now() - parseInt(cacheTimestamp);
            if (age < 30000) { // 30 seconds
                // console.log('✅ Using cached search tokens');
                setAllTokens(JSON.parse(cachedData));
                setLoading(false);
                return;
            }
        }

        setLoading(true);
        try {
            // Fetch ALL APIs in parallel for maximum speed
            const [suiRes, summonRes, ...solanaResults] = await Promise.all([
                fetch('/api/pairs'),
                fetch('/api/summon-coins'),
                // Fetch 10 popular Solana tokens for better diversity and representation
                ...['SOL', 'JUP', 'BONK', 'WIF', 'PYTH', 'ORCA', 'RAY', 'JTO', 'USDC', 'USDT'].map(token =>
                    fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(token)}`)
                        .then(res => res.ok ? res.json() : null)
                        .catch(() => null)
                )
            ]);

            let tokens = [];
            let suiTokens = [];
            let summonTokens = [];

            // 1. Process Sui pairs
            if (suiRes.ok) {
                const suiData = await suiRes.json();
                const suiPairs = (suiData.documents || []).flatMap(doc => doc.pairs || []);

                suiTokens = suiPairs.map(pair => {
                    const metrics = pair?.metrics || {};
                    const coinA = metrics.coinA || '';
                    const coinB = metrics.coinB || '';
                    let tokenSymbol = coinA.split('::').pop() || coinA;
                    let tokenName = metrics.coinAName || tokenSymbol;

                    if (tokenSymbol === 'SUI' || tokenName === 'SUI') {
                        tokenSymbol = coinB.split('::').pop() || coinB;
                        tokenName = metrics.coinBName || tokenSymbol;
                    }

                    return {
                        symbol: tokenSymbol,
                        name: tokenName,
                        iconUrl: null,
                        pairAddress: metrics.poolId || pair.pairAddress,
                        chainId: 'sui',
                        chain: 'Sui',
                        createdAt: pair.pairCreatedAt || metrics.createdAt,
                    };
                });
            }

            // 2. Process Summon coins (keep separate)
            if (summonRes.ok) {
                const summonData = await summonRes.json();
                if (summonData.success && Array.isArray(summonData.coins)) {
                    summonTokens = summonData.coins
                        .filter(coin => coin.chain === 'sui' && coin.packageId && coin.packageId.startsWith('0x'))
                        .map(coin => ({
                            symbol: coin.symbol || 'Unknown',
                            name: coin.name || 'Unknown',
                            iconUrl: coin.iconUrl || null,
                            pairAddress: coin.bondingCurve || coin._id,
                            chainId: 'sui',
                            chain: 'Summon', // Changed to identify Summon tokens
                            createdAt: coin.createdAt,
                        }));
                }
            }

            // 3. Process Solana pairs from parallel requests
            let allSolPairs = [];
            solanaResults.forEach(data => {
                if (data && Array.isArray(data.pairs)) {
                    const solPairs = data.pairs.filter(pair => pair.chainId === 'solana');
                    allSolPairs = [...allSolPairs, ...solPairs];
                }
            });

            // Remove duplicates by base token address
            const uniquePairsMap = new Map();
            allSolPairs.forEach(pair => {
                const key = pair.baseToken?.address || pair.pairAddress;
                if (!uniquePairsMap.has(key)) {
                    uniquePairsMap.set(key, pair);
                }
            });

            const uniqueSolPairs = Array.from(uniquePairsMap.values());

            // Sort by liquidity and take top 100 for better quality
            const sortedSolPairs = uniqueSolPairs
                .sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))
                .slice(0, 100);

            const solTokens = sortedSolPairs.map(pair => {
                const imageUrl = pair.info?.imageUrl || pair.info?.header || null;
                return {
                    symbol: pair.baseToken?.symbol || 'Unknown',
                    name: pair.baseToken?.name || 'Unknown',
                    iconUrl: imageUrl,
                    pairAddress: pair.pairAddress,
                    chainId: 'solana',
                    chain: 'Solana',
                    createdAt: pair.pairCreatedAt,
                };
            });

            // Interleave SUI, Summon, and Solana tokens for equal representation
            // console.log('🔍 Before interleaving - SUI:', suiTokens.length, 'Summon:', summonTokens.length, 'Solana:', solTokens.length);
            const interleavedTokens = [];
            const maxLength = Math.max(suiTokens.length, summonTokens.length, solTokens.length);
            for (let i = 0; i < maxLength; i++) {
                if (i < suiTokens.length) interleavedTokens.push(suiTokens[i]);
                if (i < summonTokens.length) interleavedTokens.push(summonTokens[i]);
                if (i < solTokens.length) interleavedTokens.push(solTokens[i]);
            }
            tokens = interleavedTokens;
            // console.log('✅ After interleaving - Total tokens:', tokens.length);
            // console.log('📊 First 10 tokens:', tokens.slice(0, 10).map(t => `${t.symbol} (${t.chain})`));

            // Cache the result
            localStorage.setItem(cacheKey, JSON.stringify(tokens));
            localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString());

            setAllTokens(tokens);
        } catch (error) {
            console.error('Failed to fetch tokens:', error);
        } finally {
            setLoading(false);
        }
    };


    const handleTokenClick = (token) => {
        // Save to history
        saveToHistory(token);

        const chainId = token.chainId || 'sui';
        const address = token.pairAddress || 'sample-address';
        router.push(`/pair/${chainId}/${address}`);
        onClose();
    };

    const handleClearSearch = () => {
        setSearchQuery('');
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <Box
                position="fixed"
                top={0}
                left={0}
                right={0}
                bottom={0}
                bg="blackAlpha.800"
                backdropFilter="blur(8px)"
                zIndex={10000}
                onClick={onClose}
                animation="fadeIn 0.2s ease-in-out"
                css={{
                    '@keyframes fadeIn': {
                        from: { opacity: 0 },
                        to: { opacity: 1 }
                    }
                }}
            />

            {/* Modal */}
            <Box
                position="fixed"
                top="50%"
                left="50%"
                transform="translate(-50%, -50%)"
                width={{ base: '95%', md: '800px' }}
                maxHeight="90vh"
                bg="rgba(10, 10, 10, 0.98)"
                borderRadius="xl"
                border="1px solid"
                borderColor="whiteAlpha.300"
                zIndex={10001}
                overflow="hidden"
                boxShadow="0 25px 80px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.05)"
                animation="slideUp 0.3s ease-out"
                css={{
                    '@keyframes slideUp': {
                        from: {
                            opacity: 0,
                            transform: 'translate(-50%, -45%)'
                        },
                        to: {
                            opacity: 1,
                            transform: 'translate(-50%, -50%)'
                        }
                    }
                }}
            >
                {/* Header with Search */}
                <Box p={4} borderBottom="1px solid" borderColor="whiteAlpha.200">
                    <HStack spacing={3}>
                        <Search size={20} color="rgba(255, 255, 255, 0.6)" />
                        <Input
                            placeholder="Search tokens..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            bg="transparent"
                            border="none"
                            color="white"
                            fontSize="md"
                            _placeholder={{ color: 'whiteAlpha.600' }}
                            _focus={{ outline: 'none' }}
                            autoFocus
                        />
                        {searchQuery && (
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={handleClearSearch}
                                color="whiteAlpha.600"
                                _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                                borderRadius="md"
                            >
                                Clear
                            </Button>
                        )}
                        <HStack spacing={2}>
                            <Badge
                                fontSize="10px"
                                px={2}
                                py={1}
                                borderRadius="md"
                                bg="whiteAlpha.100"
                                color="whiteAlpha.600"
                                fontWeight="medium"
                                textTransform="none"
                            >
                                ESC
                            </Badge>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={onClose}
                                color="whiteAlpha.600"
                                _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                                borderRadius="md"
                                p={2}
                            >
                                <X size={18} />
                            </Button>
                        </HStack>
                    </HStack>
                </Box>

                {/* History Section - Fixed Label, Scrollable Coins, Fixed Clear Button */}
                {searchHistory.length > 0 && (
                    <HStack
                        spacing={0}
                        px={4}
                        py={3}
                        borderBottom="1px solid"
                        borderColor="whiteAlpha.200"
                        align="center"
                    >
                        {/* Fixed History Label */}
                        <HStack spacing={2} flexShrink={0} mr={3}>
                            <Text fontSize="sm" fontWeight="bold" color="white">📜</Text>
                            <Text fontSize="sm" fontWeight="bold" color="white">History</Text>
                        </HStack>

                        {/* Scrollable Coins */}
                        <Box
                            flex={1}
                            overflowX="auto"
                            overflowY="hidden"
                            onWheel={(e) => {
                                e.currentTarget.scrollLeft += e.deltaY;
                            }}
                            css={{
                                '&::-webkit-scrollbar': {
                                    display: 'none',
                                },
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none',
                                '&::-webkit-scrollbar-track': {
                                    background: 'transparent',
                                },
                                '&::-webkit-scrollbar-thumb': {
                                    background: 'rgba(255, 255, 255, 0.2)',
                                    borderRadius: '3px',
                                },
                                '&::-webkit-scrollbar-thumb:hover': {
                                    background: 'rgba(255, 255, 255, 0.3)',
                                },
                            }}
                        >
                            <HStack spacing={2} flexWrap="nowrap">
                                {searchHistory.map((token, index) => (
                                    <Badge
                                        key={index}
                                        px={2}
                                        py={1.5}
                                        borderRadius="md"
                                        bg="whiteAlpha.100"
                                        cursor="pointer"
                                        onClick={() => handleTokenClick(token)}
                                        _hover={{
                                            bg: 'whiteAlpha.200',
                                        }}
                                        transition="all 0.2s ease"
                                        flexShrink={0}
                                    >
                                        <HStack spacing={2} align="center">
                                            <Box
                                                width="20px"
                                                height="20px"
                                                borderRadius="full"
                                                overflow="hidden"
                                                bg="whiteAlpha.100"
                                                flexShrink={0}
                                            >
                                                {token.iconUrl ? (
                                                    <Image
                                                        src={token.iconUrl}
                                                        alt={token.symbol}
                                                        width="20px"
                                                        height="20px"
                                                        objectFit="cover"
                                                    />
                                                ) : (
                                                    <Flex
                                                        width="100%"
                                                        height="100%"
                                                        align="center"
                                                        justify="center"
                                                        bg="blue.500"
                                                        color="white"
                                                        fontSize="10px"
                                                        fontWeight="bold"
                                                    >
                                                        {token.symbol?.charAt(0) || '?'}
                                                    </Flex>
                                                )}
                                            </Box>
                                            <Text fontSize="xs" fontWeight="medium" color="white" whiteSpace="nowrap">
                                                {token.symbol}
                                            </Text>
                                        </HStack>
                                    </Badge>
                                ))}
                            </HStack>
                        </Box>

                        {/* Fixed Clear History Button */}
                        <Button
                            size="sm"
                            variant="ghost"
                            bg="transparent"
                            color="whiteAlpha.600"
                            _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                            onClick={clearHistory}
                            fontSize="xs"
                            flexShrink={0}
                            ml={2}
                        >
                            <EraserIcon size={20} color="rgba(255, 255, 255, 0.6)" />
                            Clear
                        </Button>
                    </HStack>
                )}

                {/* Boosted Section - Fixed Label, Scrollable Badges */}
                <HStack
                    spacing={0}
                    px={4}
                    py={3}
                    borderBottom="1px solid"
                    borderColor="whiteAlpha.200"
                    align="center"
                >
                    {/* Fixed Boosted Label */}
                    <HStack spacing={2} flexShrink={0} mr={3}>
                        <Text fontSize="sm" fontWeight="bold" color="white">🔥</Text>
                        <Text fontSize="sm" fontWeight="bold" color="white">Boosted</Text>
                    </HStack>

                    {/* Scrollable Boosted Badges */}
                    <Box
                        flex={1}
                        overflowX="auto"
                        overflowY="hidden"
                        onWheel={(e) => {
                            e.currentTarget.scrollLeft += e.deltaY;
                        }}
                        css={{
                            '&::-webkit-scrollbar': {
                                display: 'none',
                            },
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            '&::-webkit-scrollbar-track': {
                                background: 'transparent',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: 'rgba(255, 255, 255, 0.2)',
                                borderRadius: '3px',
                            },
                            '&::-webkit-scrollbar-thumb:hover': {
                                background: 'rgba(255, 255, 255, 0.3)',
                            },
                        }}
                    >
                        <HStack spacing={2} flexWrap="nowrap">
                            {boostedFilters.map((filter) => (
                                <Badge
                                    key={filter.id}
                                    px={3}
                                    py={1}
                                    borderRadius="full"
                                    bg={selectedBoostedFilter === filter.id ? 'blue.500' : 'whiteAlpha.100'}
                                    color="white"
                                    fontSize="xs"
                                    cursor="pointer"
                                    onClick={() => setSelectedBoostedFilter(selectedBoostedFilter === filter.id ? null : filter.id)}
                                    _hover={{ bg: selectedBoostedFilter === filter.id ? 'blue.600' : 'whiteAlpha.200' }}
                                    transition="all 0.2s ease"
                                    flexShrink={0}
                                >
                                    <HStack spacing={1}>
                                        <Text>{filter.icon}</Text>
                                        <Text>{filter.label}</Text>
                                        <Text color="yellow.400">${filter.value}</Text>
                                    </HStack>
                                </Badge>
                            ))}
                        </HStack>
                    </Box>
                </HStack>

                {/* Recently Updated Token Info */}
                <Box p={4}>
                    <HStack justify="space-between" mb={3}>
                        <Text fontSize="sm" fontWeight="bold" color="white">
                            Recently Updated Token Info
                        </Text>
                        <Text fontSize="xs" color="blue.400" cursor="pointer" _hover={{ textDecoration: 'underline' }}>
                            👑 Claim your spot here →
                        </Text>
                    </HStack>

                    {/* Token Grid */}
                    <Box maxHeight="400px" overflowY="auto" css={{
                        '&::-webkit-scrollbar': {
                            width: '6px',
                        },
                        '&::-webkit-scrollbar-track': {
                            background: 'transparent',
                        },
                        '&::-webkit-scrollbar-thumb': {
                            background: 'rgba(255, 255, 255, 0.2)',
                            borderRadius: '3px',
                        },
                    }}>
                        {loading ? (
                            <Flex justify="center" align="center" py={10}>
                                <Spinner size="lg" color="blue.400" />
                            </Flex>
                        ) : filteredTokens.length === 0 ? (
                            <Text color="whiteAlpha.600" textAlign="center" py={10}>
                                {searchQuery ? 'No tokens found' : 'No tokens available'}
                            </Text>
                        ) : (
                            <Grid templateColumns="repeat(auto-fill, minmax(200px, 1fr))" gap={3}>
                                {filteredTokens.map((token, index) => (
                                    <Box
                                        key={index}
                                        bg="whiteAlpha.50"
                                        borderRadius="lg"
                                        p={3}
                                        cursor="pointer"
                                        onClick={() => handleTokenClick(token)}
                                        _hover={{
                                            bg: 'whiteAlpha.100',
                                            transform: 'translateY(-2px)',
                                            transition: 'all 0.2s ease',
                                        }}
                                        transition="all 0.2s ease"
                                    >
                                        <HStack spacing={3} align="flex-start">
                                            {/* Token Image - Fixed size on left */}
                                            <Box
                                                width="65px"
                                                height="70px"
                                                borderRadius="md"
                                                overflow="hidden"
                                                marginTop="5px"
                                                bg="whiteAlpha.100"
                                                flexShrink={0}
                                            >
                                                {token.iconUrl ? (
                                                    <Image
                                                        src={token.iconUrl}
                                                        alt={token.symbol}
                                                        width="65px"
                                                        height="70px"
                                                        objectFit="cover"
                                                    />
                                                ) : (
                                                    <Flex
                                                        width="100%"
                                                        height="100%"
                                                        align="center"
                                                        justify="center"
                                                        bg="blue.500"
                                                        color="white"
                                                        fontSize="xl"
                                                        fontWeight="bold"
                                                    >
                                                        {token.symbol?.charAt(0) || '?'}
                                                    </Flex>
                                                )}
                                            </Box>

                                            {/* Three rows of details aligned with image height */}
                                            <VStack spacing={1} align="flex-start" flex={1} justify="flex-start" height="56px" py={1}>
                                                {/* Row 1: Token name with optional badge */}
                                                <HStack spacing={2} align="center" width="100%">
                                                    <Text
                                                        fontSize="sm"
                                                        fontWeight="bold"
                                                        color="white"
                                                        flex={1}
                                                        overflow="hidden"
                                                        textOverflow="ellipsis"
                                                        whiteSpace="nowrap"
                                                        maxWidth="calc(100% - 40px)"
                                                        title={token.name || token.symbol}
                                                    >
                                                        {(() => {
                                                            const name = token.name || token.symbol;
                                                            return name.length > 20 ? `${name.substring(0, 12)}...` : name;
                                                        })()}
                                                    </Text>
                                                    {/* Optional badge for boosted tokens */}
                                                    {index < 3 && (
                                                        <Badge
                                                            fontSize="9px"
                                                            px={1.5}
                                                            py={0.5}
                                                            borderRadius="sm"
                                                            bg="yellow.400"
                                                            color="black"
                                                            fontWeight="bold"
                                                        >
                                                            ${(Math.random() * 100).toFixed(0)}
                                                        </Badge>
                                                    )}
                                                </HStack>

                                                {/* Row 2: Chain icon + name */}
                                                <HStack spacing={1.5} align="center">
                                                    <Image
                                                        src={token.chainId === 'solana' ? '/chain-icons/solana.svg' : '/chain-icons/sui.svg'}
                                                        alt={token.chain}
                                                        width="14px"
                                                        height="14px"
                                                    />
                                                    <Text fontSize="xs" color="whiteAlpha.600">
                                                        {token.chain}
                                                    </Text>
                                                </HStack>

                                                {/* Row 3: Social icons */}
                                                <HStack spacing={0.5} align="center">
                                                    <Box
                                                        as="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            // Handle website click
                                                        }}
                                                        p={0.5}
                                                        borderRadius="sm"
                                                        _hover={{ bg: 'whiteAlpha.200' }}
                                                        display="flex"
                                                        alignItems="center"
                                                        justifyContent="center"
                                                    >
                                                        <Icon as={FaGlobe} boxSize="13px" color="whiteAlpha.600" />
                                                    </Box>
                                                    <Box
                                                        as="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            // Handle X/Twitter click
                                                        }}
                                                        p={0.5}
                                                        borderRadius="sm"
                                                        _hover={{ bg: 'whiteAlpha.200' }}
                                                        display="flex"
                                                        alignItems="center"
                                                        justifyContent="center"
                                                    >
                                                        <Icon as={FaXTwitter} boxSize="13px" color="whiteAlpha.600" />
                                                    </Box>
                                                    <Box
                                                        as="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            // Handle Telegram click
                                                        }}
                                                        p={0.5}
                                                        borderRadius="sm"
                                                        _hover={{ bg: 'whiteAlpha.200' }}
                                                        display="flex"
                                                        alignItems="center"
                                                        justifyContent="center"
                                                    >
                                                        <Icon as={FaTelegramPlane} boxSize="13px" color="whiteAlpha.600" />
                                                    </Box>
                                                </HStack>
                                            </VStack>
                                        </HStack>
                                    </Box>
                                ))}
                            </Grid>
                        )}
                    </Box>
                </Box>
            </Box>
        </>
    );
};

export default SearchModal;
