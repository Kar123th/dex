"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Box,
    Flex,
    Text,
    HStack,
    VStack,
    IconButton,
    Input,
    Button,
} from '@chakra-ui/react';
import { Plus, X, Settings, Check, Clock, Trash, Minus, Edit2, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { useSidebar } from '@/contexts/SidebarContext';

// Helper function to format numbers
const formatNumber = (num) => {
    if (!num || isNaN(num)) return 'N/A';
    const value = Number(num);
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    if (value < 0.01) return `$${value.toFixed(6)}`;
    return `$${value.toFixed(2)}`;
};

// ChartCard Component
const ChartCard = ({ chart, columns, spacing, cardHeight, showHeader, showFooter, onDelete }) => {
    const chartContainerRef = useRef(null);
    const widgetRef = useRef(null);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        // Clear previous widget
        if (chartContainerRef.current) {
            chartContainerRef.current.innerHTML = '';
        }

        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.onload = () => {
            if (window.TradingView && chartContainerRef.current) {
                // Comprehensive symbol mapping for TradingView
                const symbolMap = {
                    'SOL': 'BINANCE:SOLUSDT',
                    'BONK': 'BINANCE:BONKUSDT',
                    'JUP': 'BINANCE:JUPUSDT',
                    'BTC': 'BINANCE:BTCUSDT',
                    'ETH': 'BINANCE:ETHUSDT',
                    'BNB': 'BINANCE:BNBUSDT',
                    'SUI': 'BINANCE:SUIUSDT',
                    'AVAX': 'BINANCE:AVAXUSDT',
                    'ADA': 'BINANCE:ADAUSDT',
                    'MATIC': 'BINANCE:MATICUSDT',
                    'DOT': 'BINANCE:DOTUSDT',
                };

                // Determine the correct symbol
                let tvSymbol = symbolMap[chart.symbol] || 'BINANCE:BTCUSDT';

                // If not in map, try to construct it
                if (!symbolMap[chart.symbol]) {
                    if (chart.chainId === 'solana') {
                        tvSymbol = `BINANCE:${chart.symbol}USDT`;
                    } else if (chart.chainId === 'sui') {
                        // For unknown SUI tokens, use SUI itself as fallback
                        tvSymbol = 'BINANCE:SUIUSDT';
                    }
                }

                widgetRef.current = new window.TradingView.widget({
                    width: '100%',
                    height: '300px',
                    symbol: tvSymbol,
                    interval: 'D',
                    timezone: 'Etc/UTC',
                    theme: 'dark',
                    style: '1',
                    locale: 'en',
                    toolbar_bg: '#0A0A0A',
                    enable_publishing: false,
                    hide_top_toolbar: !showHeader,
                    hide_legend: true,
                    save_image: false,
                    container_id: `tradingview_${chart.id}`,
                    backgroundColor: '#0A0A0A',
                    gridColor: 'rgba(255, 255, 255, 0.06)',
                });
            }
        };
        document.head.appendChild(script);

        return () => {
            if (document.head.contains(script)) {
                document.head.removeChild(script);
            }
            if (widgetRef.current) {
                widgetRef.current = null;
            }
        };
    }, [chart.id, chart.symbol, chart.chainId, showHeader, cardHeight]);

    return (
        <VStack
            bg="#0F0F0F"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="lg"
            spacing={0}
            w={{
                base: '100%',
                md: columns === 1 ? '100%' : `calc((100% - ${(columns - 1) * spacing * 4}px) / ${columns})`
            }}
            maxW={{
                base: '100%',
                md: `calc((100% - ${(columns - 1) * spacing * 4}px) / ${columns})`
            }}
            flexShrink={0}
            flexGrow={0}
            h={{ base: '400px', md: `${400 * (cardHeight / 100)}px` }}
            overflow="hidden"
        >
            {/* Header */}
            {showHeader && (
                <HStack
                    w="100%"
                    p={3}
                    borderBottom="1px solid"
                    borderColor="whiteAlpha.100"
                    justify="space-between"
                    bg="#0A0A0A"
                >
                    <HStack spacing={2}>
                        <Text fontSize="sm" fontWeight="bold" color="white">
                            {chart.symbol}
                        </Text>
                        <Text fontSize="xs" color="whiteAlpha.600">
                            / {chart.name}
                        </Text>
                    </HStack>
                    <HStack spacing={3} fontSize="xs">
                        <VStack spacing={0} align="flex-end">
                            <Text color="whiteAlpha.500" fontSize="2xs">MCap</Text>
                            <Text color="white" fontWeight="medium">{formatNumber(chart.mcap)}</Text>
                        </VStack>
                        <VStack spacing={0} align="flex-end">
                            <Text color="whiteAlpha.500" fontSize="2xs">Price</Text>
                            <Text color="white" fontWeight="medium">{formatNumber(chart.price)}</Text>
                        </VStack>
                        <VStack spacing={0} align="flex-end">
                            <Text color="whiteAlpha.500" fontSize="2xs">1h</Text>
                            <Text color={chart.priceChange1h >= 0 ? 'green.400' : 'red.400'} fontWeight="medium">
                                {chart.priceChange1h >= 0 ? '+' : ''}{chart.priceChange1h.toFixed(2)}%
                            </Text>
                        </VStack>
                        <VStack spacing={0} align="flex-end">
                            <Text color="whiteAlpha.500" fontSize="2xs">24h</Text>
                            <Text color={chart.priceChange24h >= 0 ? 'green.400' : 'red.400'} fontWeight="medium">
                                {chart.priceChange24h >= 0 ? '+' : ''}{chart.priceChange24h.toFixed(2)}%
                            </Text>
                        </VStack>
                    </HStack>
                </HStack>
            )}

            {/* Chart */}
            <Box
                ref={chartContainerRef}
                id={`tradingview_${chart.id}`}
                w="100%"
                flex={1}
                minH="200px"
                bg="#0A0A0A"
            />

            {/* Footer Controls */}
            {showFooter && (
                <HStack
                    w="100%"
                    p={2}
                    borderTop="1px solid"
                    borderColor="whiteAlpha.100"
                    justify="space-between"
                    bg="#0A0A0A"
                >
                    <HStack spacing={1}>
                        <IconButton
                            aria-label="Delete chart"
                            icon={<X size={14} />}
                            size="xs"
                            variant="ghost"
                            color="whiteAlpha.600"
                            _hover={{ color: 'red.400', bg: 'whiteAlpha.100' }}
                            onClick={onDelete}
                        />
                        <IconButton
                            aria-label="Move left"
                            icon={<ChevronLeft size={14} />}
                            size="xs"
                            variant="ghost"
                            color="whiteAlpha.600"
                            _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                        />
                        <IconButton
                            aria-label="Move right"
                            icon={<ChevronRight size={14} />}
                            size="xs"
                            variant="ghost"
                            color="whiteAlpha.600"
                            _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                        />
                    </HStack>
                    <HStack spacing={1}>
                        <IconButton
                            aria-label="Resize"
                            icon={<Minimize2 size={14} />}
                            size="xs"
                            variant="ghost"
                            color="whiteAlpha.600"
                            _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                        />
                        <IconButton
                            aria-label="Maximize"
                            icon={<Maximize2 size={14} />}
                            size="xs"
                            variant="ghost"
                            color="whiteAlpha.600"
                            _hover={{ color: 'white', bg: 'whiteAlpha.100' }}
                        />
                    </HStack>
                </HStack>
            )}
        </VStack>
    );
};

const MultichartsPage = () => {
    const { showSidebar, setShowSidebar } = useSidebar();
    const [columns, setColumns] = useState(3);
    const [cardHeight, setCardHeight] = useState(100);
    const [spacing, setSpacing] = useState(2);
    const [showHeader, setShowHeader] = useState(true);
    const [showFooter, setShowFooter] = useState(true);

    // Chart interval state
    const [chartInterval, setChartInterval] = useState('Default');
    const [isIntervalDropdownOpen, setIsIntervalDropdownOpen] = useState(false);
    const intervalButtonRef = useRef(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

    // Interval options
    const intervalOptions = [
        'Default',
        '1 minute',
        '3 minutes',
        '5 minutes',
        '15 minutes',
        '30 minutes',
        '1 hour',
        '2 hours',
        '4 hours',
        '8 hours',
        '12 hours',
        '1 second',
        '15 seconds',
        '30 seconds',
        '1 day',
        '3 days',
        '1 week',
        '1 month'
    ];

    // Tab management
    const [tabs, setTabs] = useState([{ id: 'main', name: 'Main Tab', isMain: true }]);
    const [activeTabId, setActiveTabId] = useState('main');
    const [isManageModalOpen, setIsManageModalOpen] = useState(false);
    const [newTabName, setNewTabName] = useState('');
    const [editingTabId, setEditingTabId] = useState(null);
    const [editingTabName, setEditingTabName] = useState('');

    // Chart management
    const [charts, setCharts] = useState([]);
    const [loadingCharts, setLoadingCharts] = useState(false);

    // Fetch trending coins
    const fetchTrendingCoins = useCallback(async () => {
        setLoadingCharts(true);
        try {
            let trendingCoins = [];

            // Fetch multiple popular Solana tokens for better variety
            try {
                const solanaTokens = ['SOL', 'BONK', 'JUP'];
                const solanaResults = await Promise.all(
                    solanaTokens.map(token =>
                        fetch(`https://api.dexscreener.com/latest/dex/search?q=${token}`)
                            .then(res => res.ok ? res.json() : null)
                            .catch(() => null)
                    )
                );

                solanaResults.forEach(data => {
                    if (data && data.pairs && Array.isArray(data.pairs)) {
                        const pair = data.pairs.find(p => p.chainId === 'solana' && p.quoteToken?.symbol === 'SOL');
                        if (pair && trendingCoins.length < 3) {
                            trendingCoins.push({
                                id: pair.pairAddress,
                                symbol: pair.baseToken?.symbol || 'BTC',
                                name: pair.baseToken?.name || 'Bitcoin',
                                price: pair.priceUsd || '0',
                                mcap: pair.fdv || pair.marketCap || 0,
                                priceChange1h: pair.priceChange?.h1 || 0,
                                priceChange24h: pair.priceChange?.h24 || 0,
                                chainId: 'solana',
                                pairAddress: pair.pairAddress,
                                dexId: pair.dexId || 'raydium',
                                logo: pair.info?.imageUrl || null
                            });
                        }
                    }
                });
            } catch (err) {
                console.error('Error fetching Solana pairs:', err);
            }

            // Fetch Summon coins
            try {
                const summonRes = await fetch('/api/summon-coins');
                if (summonRes.ok) {
                    const summonData = await summonRes.json();
                    if (summonData.success && Array.isArray(summonData.coins)) {
                        const summonCoins = summonData.coins
                            .filter(coin => coin.chain === 'sui' && coin.symbol)
                            .slice(0, 3)
                            .map(coin => ({
                                id: coin._id || coin.bondingCurve || `summon-${Math.random()}`,
                                symbol: coin.symbol || 'SUI',
                                name: coin.name || 'Sui Token',
                                price: coin.currentPrice || '0',
                                mcap: coin.mcap || 0,
                                priceChange1h: 0,
                                priceChange24h: 0,
                                chainId: 'sui',
                                pairAddress: coin.bondingCurve || coin._id,
                                dexId: 'summon',
                                logo: coin.iconUrl || null
                            }));
                        trendingCoins.push(...summonCoins);
                    }
                }
            } catch (err) {
                console.error('Error fetching Summon coins:', err);
            }

            // Ensure we have exactly 6 charts - fill with popular cryptos if needed
            const popularCryptos = [
                { symbol: 'BTC', name: 'Bitcoin' },
                { symbol: 'ETH', name: 'Ethereum' },
                { symbol: 'BNB', name: 'Binance Coin' }
            ];

            while (trendingCoins.length < 6) {
                const crypto = popularCryptos[trendingCoins.length % popularCryptos.length];
                trendingCoins.push({
                    id: `fallback-${trendingCoins.length}`,
                    symbol: crypto.symbol,
                    name: crypto.name,
                    price: '0',
                    mcap: 0,
                    priceChange1h: 0,
                    priceChange24h: 0,
                    chainId: 'solana',
                    pairAddress: `fallback-${trendingCoins.length}`,
                    dexId: 'binance',
                    logo: null
                });
            }

            return trendingCoins.slice(0, 6); // Ensure exactly 6
        } catch (error) {
            console.error('Error fetching trending coins:', error);
            // Return 6 fallback charts
            return [
                { id: '1', symbol: 'BTC', name: 'Bitcoin', price: '0', mcap: 0, priceChange1h: 0, priceChange24h: 0, chainId: 'solana', pairAddress: '1', dexId: 'binance', logo: null },
                { id: '2', symbol: 'ETH', name: 'Ethereum', price: '0', mcap: 0, priceChange1h: 0, priceChange24h: 0, chainId: 'solana', pairAddress: '2', dexId: 'binance', logo: null },
                { id: '3', symbol: 'BNB', name: 'Binance Coin', price: '0', mcap: 0, priceChange1h: 0, priceChange24h: 0, chainId: 'solana', pairAddress: '3', dexId: 'binance', logo: null },
                { id: '4', symbol: 'SOL', name: 'Solana', price: '0', mcap: 0, priceChange1h: 0, priceChange24h: 0, chainId: 'solana', pairAddress: '4', dexId: 'binance', logo: null },
                { id: '5', symbol: 'ADA', name: 'Cardano', price: '0', mcap: 0, priceChange1h: 0, priceChange24h: 0, chainId: 'solana', pairAddress: '5', dexId: 'binance', logo: null },
                { id: '6', symbol: 'AVAX', name: 'Avalanche', price: '0', mcap: 0, priceChange1h: 0, priceChange24h: 0, chainId: 'solana', pairAddress: '6', dexId: 'binance', logo: null }
            ];
        } finally {
            setLoadingCharts(false);
        }
    }, []);

    // Add suggested charts
    const addSuggestedCharts = async () => {
        const trending = await fetchTrendingCoins();
        setCharts(trending);
    };

    // Delete a chart
    const deleteChart = (chartId) => {
        setCharts(charts.filter(chart => chart.id !== chartId));
    };

    // Clear all charts
    const clearAllCharts = () => {
        setCharts([]);
    };

    // Tab management functions
    const createTab = () => {
        if (newTabName.trim()) {
            const newTab = {
                id: `tab-${Date.now()}`,
                name: newTabName.trim(),
                isMain: false
            };
            setTabs([...tabs, newTab]);
            setNewTabName('');
        }
    };

    const deleteTab = (tabId) => {
        setTabs(tabs.filter(tab => tab.id !== tabId));
        if (activeTabId === tabId) {
            setActiveTabId('main');
        }
    };

    const startRenaming = (tab) => {
        setEditingTabId(tab.id);
        setEditingTabName(tab.name);
    };

    const saveRename = () => {
        if (editingTabName.trim()) {
            setTabs(tabs.map(tab =>
                tab.id === editingTabId
                    ? { ...tab, name: editingTabName.trim() }
                    : tab
            ));
        }
        setEditingTabId(null);
        setEditingTabName('');
    };

    // Update dropdown position when it opens
    useEffect(() => {
        if (isIntervalDropdownOpen && intervalButtonRef.current) {
            const rect = intervalButtonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 4,
                left: rect.left
            });
        }
    }, [isIntervalDropdownOpen]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isIntervalDropdownOpen && !event.target.closest('[data-interval-dropdown]')) {
                setIsIntervalDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isIntervalDropdownOpen]);

    return (
        <Box
            minHeight="100vh"
            bg="#0A0A0A"
            color="white"
            fontFamily="Dex"
        >
            {/* Top Control Bar */}
            <Box
                bg="#0A0A0A"
                borderBottom="1px solid"
                borderColor="whiteAlpha.200"
                position="relative"
            // zIndex={999}
            >
                {/* First Row - All Tabs */}
                <Flex align="center" px={6} py={2} gap={2}>
                    {tabs.map((tab) => (
                        <Box key={tab.id} position="relative">
                            <HStack
                                bg="transparent"
                                px={3}
                                py={1.5}
                                spacing={2}
                                cursor="pointer"
                                onClick={() => setActiveTabId(tab.id)}
                                opacity={activeTabId === tab.id ? 1 : 0.6}
                                _hover={{ opacity: 1 }}
                            >
                                <Text fontSize="sm" fontWeight="medium" color="white">
                                    {tab.name}
                                </Text>
                                {!tab.isMain && (
                                    <IconButton
                                        aria-label="Close tab"
                                        size="xs"
                                        variant="ghost"
                                        icon={<X size={14} />}
                                        color="whiteAlpha.600"
                                        _hover={{ color: 'white', bg: 'whiteAlpha.200' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteTab(tab.id);
                                        }}
                                    />
                                )}
                            </HStack>
                            {/* Active indicator - bottom border */}
                            {activeTabId === tab.id && (
                                <Box
                                    position="absolute"
                                    bottom="-10px"
                                    left={0}
                                    right={0}
                                    height="2px"
                                    bg="white"
                                />
                            )}
                        </Box>
                    ))}
                </Flex>

                {/* Separator Line */}
                <Box borderTop="1px solid" borderColor="whiteAlpha.200" />

                {/* Second Row - Manage tabs + All Controls */}
                <Flex
                    align="center"
                    gap={{ base: 2, md: 3 }}
                    px={{ base: 3, md: 6 }}
                    py={{ base: 3, md: 4 }}
                    overflowX="auto"
                    overflowY="hidden"
                    css={{
                        '&::-webkit-scrollbar': {
                            height: '6px',
                        },
                        '&::-webkit-scrollbar-track': {
                            background: 'rgba(255, 255, 255, 0.05)',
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
                    {/* Manage tabs - with border */}
                    <HStack
                        spacing={1}
                        px={2}
                        py={1}
                        borderRadius="md"
                        border="1px solid"
                        borderColor="whiteAlpha.300"
                        cursor="pointer"
                        _hover={{ bg: 'whiteAlpha.100' }}
                        onClick={() => setIsManageModalOpen(true)}
                        flexShrink={0}
                    >
                        <Settings size={12} />
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="white" whiteSpace="nowrap">Manage tabs</Text>
                    </HStack>

                    {/* Show label */}
                    <Text fontSize={{ base: 'xs', md: 'sm' }} color="whiteAlpha.900" px={{ base: 1, md: 2 }} display={{ base: 'none', sm: 'block' }} flexShrink={0}>
                        Show:
                    </Text>

                    {/* Menu checkbox */}
                    <HStack
                        spacing={2}
                        cursor="pointer"
                        onClick={() => setShowSidebar(!showSidebar)}
                        flexShrink={0}
                    >
                        <Box
                            w="14px"
                            h="14px"
                            bg="whiteAlpha.800"
                            borderRadius="2px"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            {showSidebar && <Check size={10} color="black" strokeWidth={3} />}
                        </Box>
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="white" whiteSpace="nowrap">Menu</Text>
                    </HStack>

                    {/* Header checkbox */}
                    <HStack
                        spacing={2}
                        cursor="pointer"
                        onClick={() => setShowHeader(!showHeader)}
                        flexShrink={0}
                    >
                        <Box
                            w="14px"
                            h="14px"
                            bg="whiteAlpha.800"
                            borderRadius="2px"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            {showHeader && <Check size={10} color="black" strokeWidth={3} />}
                        </Box>
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="white" whiteSpace="nowrap">Header</Text>
                    </HStack>

                    {/* Footer checkbox */}
                    <HStack
                        spacing={2}
                        cursor="pointer"
                        onClick={() => setShowFooter(!showFooter)}
                        flexShrink={0}
                    >
                        <Box
                            w="14px"
                            h="14px"
                            bg="whiteAlpha.800"
                            borderRadius="2px"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            {showFooter && <Check size={10} color="black" strokeWidth={3} />}
                        </Box>
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="white" whiteSpace="nowrap">Footer</Text>
                    </HStack>

                    {/* Chart Interval - with dropdown */}
                    <Box position="relative" flexShrink={0} data-interval-dropdown ref={intervalButtonRef}>
                        <HStack
                            spacing={1}
                            px={2}
                            py={1}
                            borderRadius="md"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setIsIntervalDropdownOpen(!isIntervalDropdownOpen)}
                        >
                            <Clock size={12} />
                            <Text fontSize={{ base: '2xs', sm: 'xs' }} color="white" whiteSpace="nowrap" display={{ base: 'none', sm: 'block' }}>
                                Chart Interval: {chartInterval}
                            </Text>
                            <Text fontSize="2xs" color="white" whiteSpace="nowrap" display={{ base: 'block', sm: 'none' }}>
                                {chartInterval}
                            </Text>
                        </HStack>

                        {/* Dropdown Menu */}
                        {isIntervalDropdownOpen && (
                            <Box
                                position="fixed"
                                top={`${dropdownPosition.top}px`}
                                left={`${dropdownPosition.left}px`}
                                bg="#2A2A2A"
                                borderRadius="md"
                                border="1px solid"
                                borderColor="whiteAlpha.300"
                                minW="200px"
                                maxH="400px"
                                overflowY="auto"
                                zIndex={9999}
                                boxShadow="0 4px 12px rgba(0, 0, 0, 0.5)"
                                css={{
                                    '&::-webkit-scrollbar': {
                                        width: '6px',
                                    },
                                    '&::-webkit-scrollbar-track': {
                                        background: 'rgba(255, 255, 255, 0.05)',
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                        background: 'rgba(255, 255, 255, 0.2)',
                                        borderRadius: '3px',
                                    },
                                }}
                            >
                                {intervalOptions.map((option, index) => (
                                    <Box
                                        key={index}
                                        px={3}
                                        py={2}
                                        cursor="pointer"
                                        bg={chartInterval === option ? 'whiteAlpha.100' : 'transparent'}
                                        _hover={{ bg: 'whiteAlpha.200' }}
                                        onClick={() => {
                                            setChartInterval(option);
                                            setIsIntervalDropdownOpen(false);
                                        }}
                                    >
                                        <HStack spacing={2}>
                                            {chartInterval === option && <Check size={14} color="white" />}
                                            <Text fontSize="sm" color="white" ml={chartInterval === option ? 0 : 6}>
                                                {option}
                                            </Text>
                                        </HStack>
                                    </Box>
                                ))}
                            </Box>
                        )}
                    </Box>

                    {/* Columns - both - and + buttons */}
                    <HStack spacing={1} flexShrink={0}>
                        <Box
                            px={1.5}
                            py={0.5}
                            borderRadius="sm"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setColumns(Math.max(1, columns - 1))}
                        >
                            <Minus size={10} />
                        </Box>
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="whiteAlpha.700" whiteSpace="nowrap">Columns: {columns}</Text>
                        <Box
                            px={1.5}
                            py={0.5}
                            borderRadius="sm"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setColumns(Math.min(6, columns + 1))}
                        >
                            <Plus size={10} />
                        </Box>
                    </HStack>

                    {/* Card height - both - and + buttons */}
                    <HStack spacing={1} flexShrink={0}>
                        <Box
                            px={1.5}
                            py={0.5}
                            borderRadius="sm"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setCardHeight(Math.max(50, cardHeight - 10))}
                        >
                            <Minus size={10} />
                        </Box>
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="whiteAlpha.700" whiteSpace="nowrap" display={{ base: 'none', sm: 'block' }}>Card height: {cardHeight}%</Text>
                        <Text fontSize="2xs" color="whiteAlpha.700" whiteSpace="nowrap" display={{ base: 'block', sm: 'none' }}>Height: {cardHeight}%</Text>
                        <Box
                            px={1.5}
                            py={0.5}
                            borderRadius="sm"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setCardHeight(Math.min(200, cardHeight + 10))}
                        >
                            <Plus size={10} />
                        </Box>
                    </HStack>

                    {/* Spacing - both - and + buttons */}
                    <HStack spacing={1} flexShrink={0}>
                        <Box
                            px={1.5}
                            py={0.5}
                            borderRadius="sm"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setSpacing(Math.max(0, spacing - 1))}
                        >
                            <Minus size={10} />
                        </Box>
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="whiteAlpha.700" whiteSpace="nowrap">Spacing: {spacing}</Text>
                        <Box
                            px={1.5}
                            py={0.5}
                            borderRadius="sm"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            cursor="pointer"
                            _hover={{ bg: 'whiteAlpha.100' }}
                            onClick={() => setSpacing(Math.min(10, spacing + 1))}
                        >
                            <Plus size={10} />
                        </Box>
                    </HStack>

                    {/* Spacer to push Clear tab to the right on large screens */}
                    <Box flex={1} display={{ base: 'none', xl: 'block' }} />

                    {/* Clear tab - Always visible */}
                    <HStack spacing={1} cursor="pointer" _hover={{ color: 'whiteAlpha.700' }} flexShrink={0} onClick={clearAllCharts}>
                        <Trash size={14} />
                        <Text fontSize={{ base: '2xs', sm: 'xs' }} color="white" whiteSpace="nowrap">Clear tab</Text>
                    </HStack>
                </Flex>
            </Box>

            {/* Main Content Area */}
            <Box
                flex={1}
                w="100%"
                bg="#0A0A0A"
                px={{ base: 3, md: 6 }}
                py={{ base: 3, md: 6 }}
            >
                <Flex
                    gap={`${spacing * 4}px`}
                    align="flex-start"
                    justify="flex-start"
                    flexWrap="wrap"
                >
                    {/* Render chart cards if charts exist */}
                    {charts.map((chart) => (
                        <ChartCard
                            key={chart.id}
                            chart={chart}
                            columns={columns}
                            spacing={spacing}
                            cardHeight={cardHeight}
                            showHeader={showHeader}
                            showFooter={showFooter}
                            onDelete={() => deleteChart(chart.id)}
                        />
                    ))}

                    {/* Show empty state cards only when no charts */}
                    {charts.length === 0 && (
                        <>
                            {/* Add Chart Card */}
                            <VStack
                                bg="transparent"
                                border="2px solid"
                                borderColor="whiteAlpha.300"
                                borderRadius="lg"
                                p={{ base: 8, md: 10 }}
                                spacing={{ base: 3, md: 4 }}
                                justify="center"
                                align="center"
                                w={{
                                    base: '100%',
                                    md: columns === 1 ? '100%' : `calc((100% - ${(columns - 1) * spacing * 4}px) / ${columns})`
                                }}
                                maxW={{
                                    base: '100%',
                                    md: `calc((100% - ${(columns - 1.5) * spacing * 4}px) / ${columns})`
                                }}
                                flexShrink={0}
                                flexGrow={0}
                                minH={{ base: '200px', md: `${200 * (cardHeight / 100)}px` }}
                                cursor="pointer"
                                transition="all 0.2s"
                                _hover={{
                                    bg: 'whiteAlpha.50',
                                    borderColor: 'whiteAlpha.500',
                                }}
                            >
                                <Box
                                    bg="whiteAlpha.100"
                                    borderRadius="full"
                                    p={3}
                                    mb={1}
                                >
                                    <Plus size={28} color="white" strokeWidth={2.5} />
                                </Box>
                                <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight="600" color="white">
                                    Add Chart
                                </Text>
                                <Text fontSize={{ base: '2xs', md: 'xs' }} color="whiteAlpha.500" textAlign="center">
                                    {16 - charts.length} of 16 slots remaining
                                </Text>
                            </VStack>

                            {/* Add Suggested Charts Card */}
                            <VStack
                                bg="transparent"
                                border="2px solid"
                                borderColor="whiteAlpha.300"
                                borderRadius="lg"
                                p={{ base: 8, md: 10 }}
                                spacing={{ base: 3, md: 4 }}
                                justify="center"
                                align="center"
                                w={{
                                    base: '100%',
                                    md: columns === 1 ? '100%' : `calc((100% - ${(columns - 1) * spacing * 4}px) / ${columns})`
                                }}
                                maxW={{
                                    base: '100%',
                                    md: `calc((100% - ${(columns - 1) * spacing * 4}px) / ${columns})`
                                }}
                                flexShrink={0}
                                flexGrow={0}
                                minH={{ base: '200px', md: `${200 * (cardHeight / 100)}px` }}
                                cursor="pointer"
                                transition="all 0.2s"
                                _hover={{
                                    bg: 'whiteAlpha.50',
                                    borderColor: 'whiteAlpha.500',
                                }}
                                onClick={addSuggestedCharts}
                            >
                                <Box
                                    bg="whiteAlpha.100"
                                    borderRadius="full"
                                    p={3}
                                    mb={1}
                                >
                                    <Plus size={28} color="white" strokeWidth={2.5} />
                                </Box>
                                <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight="600" color="white">
                                    Add Suggested Charts
                                </Text>
                                <Text fontSize={{ base: '2xs', md: 'xs' }} color="whiteAlpha.500" textAlign="center">
                                    Trending coins from Solana & Sui
                                </Text>
                            </VStack>
                        </>
                    )}

                    {/* Add Chart button at the end when charts exist */}
                    {charts.length > 0 && charts.length < 16 && (
                        <VStack
                            bg="transparent"
                            border="2px solid"
                            borderColor="whiteAlpha.300"
                            borderRadius="lg"
                            p={{ base: 8, md: 10 }}
                            spacing={{ base: 3, md: 4 }}
                            justify="center"
                            align="center"
                            w={{
                                base: '100%',
                                md: columns === 1 ? '100%' : `calc((100% - ${(columns - 1) * spacing * 4}px) / ${columns})`
                            }}
                            maxW={{
                                base: '100%',
                                md: `calc((100% - ${(columns - 1.5) * spacing * 4}px) / ${columns})`
                            }}
                            flexShrink={0}
                            flexGrow={0}
                            minH={{ base: '200px', md: `${200 * (cardHeight / 100)}px` }}
                            cursor="pointer"
                            transition="all 0.2s"
                            _hover={{
                                bg: 'whiteAlpha.50',
                                borderColor: 'whiteAlpha.500',
                            }}
                        >
                            <Box
                                bg="whiteAlpha.100"
                                borderRadius="full"
                                p={3}
                                mb={1}
                            >
                                <Plus size={28} color="white" strokeWidth={2.5} />
                            </Box>
                            <Text fontSize={{ base: 'sm', md: 'md' }} fontWeight="600" color="white">
                                Add Chart
                            </Text>
                            <Text fontSize={{ base: '2xs', md: 'xs' }} color="whiteAlpha.500" textAlign="center">
                                {16 - charts.length} of 16 slots remaining
                            </Text>
                        </VStack>
                    )}
                </Flex>
            </Box >

            {/* Manage Tabs Modal */}
            {
                isManageModalOpen && (
                    <Box
                        position="fixed"
                        top={0}
                        left={0}
                        right={0}
                        bottom={0}
                        bg="blackAlpha.800"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        zIndex={1000}
                        onClick={() => setIsManageModalOpen(false)}
                    >
                        <Box
                            bg="#1F1F1F"
                            borderRadius="md"
                            p={6}
                            w="600px"
                            maxH="80vh"
                            overflowY="auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <Flex justify="space-between" align="center" mb={6}>
                                <Text fontSize="lg" fontWeight="600" color="white">Manage multicharts</Text>
                                <Box
                                    cursor="pointer"
                                    onClick={() => setIsManageModalOpen(false)}
                                    _hover={{ opacity: 0.7 }}
                                >
                                    <X size={20} />
                                </Box>
                            </Flex>

                            {/* Create New Tab */}
                            <HStack mb={6} spacing={3}>
                                <Input
                                    placeholder="New Tab"
                                    value={newTabName}
                                    onChange={(e) => setNewTabName(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && createTab()}
                                    bg="#2A2A2A"
                                    border="none"
                                    color="white"
                                    p={2}
                                    _placeholder={{ color: 'whiteAlpha.500' }}
                                    _focus={{ bg: '#333333' }}
                                    size="md"
                                />
                                <Button
                                    bg="purple.600"
                                    color="white"
                                    _hover={{ bg: 'purple.700' }}
                                    leftIcon={<Plus size={16} />}
                                    onClick={createTab}
                                    px={6}
                                >
                                    Create tab
                                </Button>
                            </HStack>

                            {/* Tabs List */}
                            <VStack spacing={3} align="stretch">
                                {tabs.map((tab) => (
                                    <Box
                                        key={tab.id}
                                        bg="#2A2A2A"
                                        p={4}
                                        borderRadius="md"
                                        _hover={{ bg: '#333333' }}
                                    >
                                        {editingTabId === tab.id ? (
                                            <Input
                                                value={editingTabName}
                                                onChange={(e) => setEditingTabName(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && saveRename()}
                                                onBlur={saveRename}
                                                autoFocus
                                                bg="#333333"
                                                border="none"
                                                color="white"
                                            />
                                        ) : (
                                            <Flex justify="space-between" align="center">
                                                <VStack align="start" spacing={0}>
                                                    <Text fontWeight="600" color="white">{tab.name}</Text>
                                                    <Text fontSize="xs" color="whiteAlpha.500">No charts</Text>
                                                </VStack>
                                                <HStack spacing={2}>
                                                    <Box
                                                        cursor="pointer"
                                                        onClick={() => startRenaming(tab)}
                                                        _hover={{ opacity: 0.7 }}
                                                        p={1}
                                                    >
                                                        <Edit2 size={16} color="white" />
                                                    </Box>
                                                    {!tab.isMain && (
                                                        <Box
                                                            cursor="pointer"
                                                            onClick={() => deleteTab(tab.id)}
                                                            _hover={{ opacity: 0.7 }}
                                                            p={1}
                                                        >
                                                            <Trash size={16} color="white" />
                                                        </Box>
                                                    )}
                                                </HStack>
                                            </Flex>
                                        )}
                                    </Box>
                                ))}
                            </VStack>
                        </Box>
                    </Box>
                )
            }
        </Box >
    );
};

export default MultichartsPage;
