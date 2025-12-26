'use client'

import { useState, useEffect } from 'react'
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  useBreakpointValue,
} from '@chakra-ui/react'
import { ChevronDown, Copy, ExternalLink } from 'lucide-react'

const TransactionsTable = ({ pairData, chainId }) => {
  const [isOpen, setIsOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('Transactions')
  const [transactions, setTransactions] = useState([])
  const [topTraders, setTopTraders] = useState([])
  const [snipers, setSnipers] = useState([])
  const [holders, setHolders] = useState([])
  const [liquidityProviders, setLiquidityProviders] = useState([])

  // Debug logging
  // console.log('TransactionsTable render:', { isOpen, activeTab, pairData, chainId })

  const onToggle = () => setIsOpen(!isOpen)

  // Responsive: show fewer columns on mobile for Transactions tab
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Show more items on mobile (15-20) vs desktop (5)
  const maxItems = isMobile ? 20 : 5;

  // Generate random transaction
  const generateTransaction = () => {
    const types = ['Buy', 'Sell'];
    const type = types[Math.floor(Math.random() * types.length)];
    const usd = (Math.random() * 5000 + 100).toFixed(2);
    const tokens = (Math.random() * 20000 + 1000).toFixed(3);
    const price = (parseFloat(usd) / parseFloat(tokens)).toFixed(4);
    const maker = Math.random().toString(36).substring(2, 8).toUpperCase();

    return {
      id: Date.now() + Math.random(),
      date: 'Just now',
      type,
      usd: usd.toLocaleString(),
      tokens: tokens.toLocaleString(),
      token: pairData?.token?.symbol || 'TOKEN',
      price: `$${price}`,
      maker,
      txn: '0x...'
    };
  };

  // Generate random trader
  const generateTrader = () => {
    const maker = Math.random().toString(36).substring(2, 8).toUpperCase();
    const bought = (Math.random() * 50000 + 10000).toFixed(0);
    const sold = (Math.random() * 50000 + 5000).toFixed(0);
    const pnl = parseFloat(sold) - parseFloat(bought);
    const unrealized = (Math.random() * 5000 - 2500).toFixed(0);

    return {
      id: Date.now() + Math.random(),
      rank: '#',
      maker,
      bought: `$${parseFloat(bought).toLocaleString()}`,
      sold: `$${parseFloat(sold).toLocaleString()}`,
      pnl: `${pnl >= 0 ? '+' : ''}$${pnl.toLocaleString()}`,
      unrealized: `${parseFloat(unrealized) >= 0 ? '+' : ''}$${parseFloat(unrealized).toLocaleString()}`,
      balance: 'Unknown',
      txns: Math.floor(Math.random() * 100 + 5),
      exp: '0x...'
    };
  };

  // Generate random sniper
  const generateSniper = () => {
    const statuses = ['Sold All', 'Holding', 'Partial Sale'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const maker = 'S' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const bought = (Math.random() * 15000 + 5000).toFixed(0);
    const sold = status === 'Holding' ? '0' : (Math.random() * 20000 + 3000).toFixed(0);
    const pnl = parseFloat(sold) - parseFloat(bought);

    return {
      id: Date.now() + Math.random(),
      status,
      maker,
      time: `${Math.floor(Math.random() * 6 + 1)}h ago`,
      bought: `$${parseFloat(bought).toLocaleString()}`,
      sold: `$${parseFloat(sold).toLocaleString()}`,
      pnl: `${pnl >= 0 ? '+' : ''}$${pnl.toLocaleString()}`,
      unrealized: `${status === 'Holding' ? '+' : ''}$${(Math.random() * 3000).toFixed(0)}`,
      balance: status === 'Sold All' ? '0' : (Math.random() * 50000).toFixed(0),
      txns: Math.floor(Math.random() * 20 + 3),
      exp: '0x...'
    };
  };

  // Generate random holder
  const generateHolder = () => {
    const address = 'H' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const percent = (Math.random() * 15 + 1).toFixed(1);
    const amount = (Math.random() * 200000000 + 10000000).toFixed(0);
    const value = (Math.random() * 50000 + 5000).toFixed(0);

    return {
      id: Date.now() + Math.random(),
      rank: '#',
      address,
      percent: `${percent}%`,
      amount: parseFloat(amount).toLocaleString(),
      value: `$${parseFloat(value).toLocaleString()}`,
      txns: Math.floor(Math.random() * 200 + 10),
      exp: '0x...'
    };
  };

  // Generate random LP
  const generateLP = () => {
    const address = 'L' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const percent = (Math.random() * 40 + 5).toFixed(1);
    const amount = (Math.random() * 150000 + 50000).toFixed(0);

    return {
      id: Date.now() + Math.random(),
      rank: '#',
      address,
      percent: `${percent}%`,
      amount: `$${parseFloat(amount).toLocaleString()}`,
      txns: Math.floor(Math.random() * 30 + 5),
      exp: '0x...'
    };
  };

  // Initialize with initial data
  useEffect(() => {
    const initialCount = isMobile ? 20 : 5;
    const initialTransactions = Array.from({ length: initialCount }, (_, idx) => {
      const txn = generateTransaction();
      const randomSeconds = Math.floor(Math.random() * 60) + idx * 5; // Random seconds with some spacing
      txn.date = randomSeconds === 0 ? 'Just now' : `${randomSeconds}s ago`;
      return txn;
    });
    setTransactions(initialTransactions);
    setTopTraders(Array.from({ length: initialCount }, generateTrader));
    setSnipers(Array.from({ length: initialCount }, generateSniper));
    setHolders(Array.from({ length: initialCount }, generateHolder));
    setLiquidityProviders(Array.from({ length: initialCount }, generateLP));
  }, [isMobile]);

  // Add new items at intervals
  useEffect(() => {
    const interval = setInterval(() => {
      // Add new transaction
      setTransactions(prev => {
        const newTxn = generateTransaction();
        newTxn.date = 'Just now';
        return [newTxn, ...prev.map((txn, idx) => {
          // Parse existing time and add random variation
          const currentMatch = txn.date.match(/(\d+)s ago/);
          if (currentMatch) {
            const currentSeconds = parseInt(currentMatch[1]);
            const newSeconds = currentSeconds + Math.floor(Math.random() * 2 + 1); // Add 1-2 seconds randomly
            return { ...txn, date: `${newSeconds}s ago` };
          }
          return { ...txn, date: `${Math.floor(Math.random() * 3 + 1)}s ago` };
        })].slice(0, maxItems); // Keep maxItems (5 desktop, 20 mobile)
      });

      // Randomly update other tabs
      if (Math.random() > 0.7) {
        setTopTraders(prev => {
          const newTrader = generateTrader();
          return [newTrader, ...prev].slice(0, maxItems);
        });
      }

      if (Math.random() > 0.8) {
        setSnipers(prev => {
          const newSniper = generateSniper();
          return [newSniper, ...prev].slice(0, maxItems);
        });
      }

      if (Math.random() > 0.85) {
        setHolders(prev => {
          const newHolder = generateHolder();
          return [newHolder, ...prev].slice(0, maxItems);
        });
      }

      if (Math.random() > 0.9) {
        setLiquidityProviders(prev => {
          const newLP = generateLP();
          return [newLP, ...prev].slice(0, maxItems);
        });
      }
    }, 1000); // Add new item every 1 second

    return () => clearInterval(interval);
  }, [pairData, maxItems]);

  // Use live data
  const mockData = {
    Transactions: transactions,
    'Top Traders': topTraders,
    Snipers: snipers,
    'Holders (3,841)': holders,
    'Liquidity Providers(4)': liquidityProviders,
  }

  const columnConfigs = {
    Transactions: isMobile
      ? [
        { key: 'date', label: 'Date', flex: '0.7' },
        { key: 'type', label: 'Type', flex: '0.6' },
        { key: 'usd', label: 'USD', flex: '0.9' },
        { key: 'tokens', label: 'Tokens', flex: '1' },
        { key: 'price', label: 'Price', flex: '0.8' },
      ]
      : [
        { key: 'date', label: 'Date', flex: '1' },
        { key: 'type', label: 'Type', flex: '0.8' },
        { key: 'usd', label: 'USD', flex: '1.2' },
        { key: 'tokens', label: 'Tokens', flex: '1.2' },
        { key: 'token', label: pairData?.token?.symbol || 'TOKEN', flex: '0.8' },
        { key: 'price', label: 'Price', flex: '1' },
        { key: 'maker', label: 'Maker', flex: '1' },
        { key: 'txn', label: 'TXN', flex: '0.5' },
      ],
    'Top Traders': [
      { key: 'rank', label: 'Rank', flex: '0.6' },
      { key: 'maker', label: 'Maker', flex: '1' },
      { key: 'bought', label: 'Bought', flex: '1.2' },
      { key: 'sold', label: 'Sold', flex: '1.2' },
      { key: 'pnl', label: 'PnL', flex: '1' },
      { key: 'unrealized', label: 'Unrealized', flex: '1.2' },
      { key: 'balance', label: 'Balance', flex: '1' },
      { key: 'txns', label: 'Txns', flex: '0.8' },
      { key: 'exp', label: 'Link', flex: '0.5' },
    ],
    Snipers: [
      { key: 'status', label: 'Status', flex: '1.2' },
      { key: 'maker', label: 'Maker', flex: '1' },
      { key: 'time', label: 'Time', flex: '0.8' },
      { key: 'bought', label: 'Bought', flex: '1.2' },
      { key: 'sold', label: 'Sold', flex: '1.2' },
      { key: 'pnl', label: 'PnL', flex: '1' },
      { key: 'unrealized', label: 'Unrealized', flex: '1.2' },
      { key: 'balance', label: 'Balance', flex: '1' },
      { key: 'txns', label: 'Txns', flex: '0.8' },
      { key: 'exp', label: 'Link', flex: '0.5' },
    ],
    'Holders (3,841)': [
      { key: 'rank', label: 'Rank', flex: '0.6' },
      { key: 'address', label: 'Address', flex: '1' },
      { key: 'percent', label: '%', flex: '0.8' },
      { key: 'amount', label: 'Amount', flex: '1.5' },
      { key: 'value', label: 'Value', flex: '1.2' },
      { key: 'txns', label: 'Txns', flex: '0.8' },
      { key: 'exp', label: 'Link', flex: '0.5' },
    ],
    'Liquidity Providers(4)': [
      { key: 'rank', label: 'Rank', flex: '0.6' },
      { key: 'address', label: 'Address', flex: '1.2' },
      { key: 'percent', label: '%', flex: '0.8' },
      { key: 'amount', label: 'Amount', flex: '1.5' },
      { key: 'txns', label: 'Txns', flex: '0.8' },
      { key: 'exp', label: 'Link', flex: '0.5' },
    ],
  }

  const tabs = [
    { label: 'Transactions', active: activeTab === 'Transactions' },
    { label: 'Top Traders', active: activeTab === 'Top Traders' },
    { label: 'Snipers', active: activeTab === 'Snipers' },
    { label: 'Holders (3,841)', active: activeTab === 'Holders (3,841)' },
    { label: 'Liquidity Providers(4)', active: activeTab === 'Liquidity Providers(4)' },
  ]

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      console.log('Copied to clipboard:', text)
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  return (
    <Box
      bg="blue.975"
      borderRadius="xl"
      border="1px solid"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      fontFamily="Dex"
      minHeight="280px"
      sx={{
        '@keyframes insertFromSide': {
          '0%': {
            opacity: 0,
            transform: 'translateX(-30px) translateY(-10px) scale(0.95)',
          },
          '60%': {
            opacity: 1,
            transform: 'translateX(5px) translateY(0) scale(1.02)',
          },
          '100%': {
            opacity: 1,
            transform: 'translateX(0) translateY(0) scale(1)',
          },
        },
        '@keyframes highlightPulse': {
          '0%': {
            backgroundColor: 'rgba(168, 85, 247, 0.5)',
            boxShadow: '0 0 15px rgba(168, 85, 247, 0.6)',
          },
          '50%': {
            backgroundColor: 'rgba(168, 85, 247, 0.3)',
            boxShadow: '0 0 10px rgba(168, 85, 247, 0.4)',
          },
          '100%': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
          },
        },
        '@keyframes pushDown': {
          '0%': {
            transform: 'translateY(0)',
          },
          '50%': {
            transform: 'translateY(3px)',
          },
          '100%': {
            transform: 'translateY(0)',
          },
        },
      }}
    >
      {/* Header with Tabs and Collapse Button */}
      <HStack
        justify="space-between"
        align="center"
        px={3}
        py={3}
        borderBottom="1px solid"
        borderColor="whiteAlpha.200"
      >
        {/* Tabs */}
        <HStack spacing={{ base: 1, md: 2 }} overflowX="auto" flexWrap="nowrap" css={{
          '&::-webkit-scrollbar': {
            height: '4px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '4px',
          },
        }}>
          {tabs.map((tab, index) => (
            <Button
              key={index}
              size={{ base: 'xs', md: 'sm' }}
              variant={tab.active ? "solid" : "ghost"}
              bg={tab.active ? "purple.500" : "transparent"}
              color={tab.active ? "white" : "whiteAlpha.600"}
              borderRadius="md"
              px={{ base: 2.5, md: 3 }}
              py={1}
              h="auto"
              minW="auto"
              fontWeight="500"
              fontSize={{ base: '10px', md: '11px' }}
              cursor="pointer"
              fontFamily="Dex"
              onClick={() => setActiveTab(tab.label)}
              _hover={{
                bg: tab.active ? "purple.600" : "whiteAlpha.100",
                color: "white"
              }}
              _active={{
                bg: tab.active ? "purple.700" : "whiteAlpha.200"
              }}
              transition="all 0.2s ease"
              flexShrink={0}
              whiteSpace="nowrap"
            >
              {tab.label}
            </Button>
          ))}
        </HStack>

        {/* Collapse Button */}
        <Button
          size="sm"
          variant="ghost"
          p={1}
          minW="20px"
          h="20px"
          onClick={onToggle}
          transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
          transition="transform 0.2s"
          _hover={{ bg: "whiteAlpha.100" }}
        >
          <ChevronDown size={12} color="white" />
        </Button>
      </HStack>

      {/* Table Content */}
      {isOpen ? (
        <Box p={{ base: 2, md: 3 }}>
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{
              width: '100%',
              minWidth: isMobile ? '500px' : '100%',
              borderCollapse: 'collapse',
              color: 'white',
              fontFamily: 'Dex',
              fontSize: isMobile ? '11px' : '11px',
              tableLayout: 'auto'
            }}>
              <thead>
                <tr>
                  {columnConfigs[activeTab]?.map((column, index) => (
                    <th
                      key={index}
                      style={{
                        padding: isMobile ? '8px 6px' : '8px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
                        textAlign: 'center',
                        fontWeight: '500',
                        color: 'white',
                        minWidth: isMobile ? '60px' : '60px',
                        fontSize: isMobile ? '10px' : '11px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mockData[activeTab] && mockData[activeTab].length > 0 ? (
                  mockData[activeTab].map((item, index) => (
                    <tr
                      key={item.id}
                      style={{
                        backgroundColor: index % 2 === 1 ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                        animation: index === 0
                          ? 'insertFromSide 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), highlightPulse 1.2s ease-out'
                          : index === 1
                            ? 'pushDown 0.3s ease-out'
                            : 'none',
                        position: 'relative',
                        transformOrigin: 'left center',
                        transition: 'all 0.3s ease-out'
                      }}
                    >
                      {columnConfigs[activeTab]?.map((column, colIndex) => {
                        const value = item[column.key];
                        const isBuy = item.type === 'Buy';
                        const isSell = item.type === 'Sell';

                        // For Transactions tab, color most fields based on buy/sell
                        let textColor = 'rgba(255, 255, 255, 0.7)';
                        if (activeTab === 'Transactions') {
                          if (isBuy && ['usd', 'tokens', 'price'].includes(column.key)) {
                            textColor = '#68D391'; // Green for buy
                          } else if (isSell && ['usd', 'tokens', 'price'].includes(column.key)) {
                            textColor = '#F56565'; // Red for sell
                          }
                        }

                        return (
                          <td
                            key={colIndex}
                            style={{
                              padding: isMobile ? '8px 6px' : '8px',
                              textAlign: 'center',
                              color: textColor,
                              minWidth: isMobile ? '60px' : '60px',
                              fontSize: isMobile ? '11px' : '11px',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {column.key === 'type' && value === 'Buy' ? (
                              <span style={{ color: '#68D391', fontWeight: '600' }}>{value}</span>
                            ) : column.key === 'type' && value === 'Sell' ? (
                              <span style={{ color: '#F56565', fontWeight: '600' }}>{value}</span>
                            ) : column.key === 'pnl' && value?.startsWith('+') ? (
                              <span style={{ color: '#68D391' }}>{value}</span>
                            ) : column.key === 'pnl' && value?.startsWith('-') ? (
                              <span style={{ color: '#F56565' }}>{value}</span>
                            ) : column.key === 'txn' || column.key === 'exp' ? (
                              <button
                                onClick={() => copyToClipboard(value)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: 'white',
                                  cursor: 'pointer',
                                  padding: '4px'
                                }}
                              >
                                🔗
                              </button>
                            ) : (
                              value
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={columnConfigs[activeTab]?.length}
                      style={{
                        padding: '16px',
                        textAlign: 'center',
                        color: 'rgba(255, 255, 255, 0.6)'
                      }}
                    >
                      No data available for {activeTab}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Box>
      ) : (
        <Box p={3} textAlign="center">
          <Text color="whiteAlpha.600" fontFamily="Dex" fontSize="12px">
            Table collapsed - click the arrow to expand
          </Text>
        </Box>
      )}
    </Box>
  )
}

export default TransactionsTable
