// DEX and Chain configuration utilities

export const getDexIcon = (dexId) => {
  const dexIcons = {
    'raydium': '/dex-icons/raydium.webp',
    'orca': '/dex-icons/raydium.webp', // Using raydium as fallback for now
    'meteora': '/dex-icons/meteora.webp',
    'pancakeswap': '/dex-icons/pancakeswap.webp',
    'quickswap': '/dex-icons/quickswap.webp',
    'uniswap': '/dex-icons/uniswap.webp',
    'pumpswap': '/dex-icons/pumpswap.webp'
  }
  
  // Convert dexId to lowercase and find matching icon
  const normalizedDexId = dexId?.toLowerCase() || ''
  
  // Check for partial matches in case the dexId contains additional info
  for (const [key, icon] of Object.entries(dexIcons)) {
    if (normalizedDexId.includes(key)) {
      return icon
    }
  }
  
  // Default fallback
  return '/dex-icons/raydium.webp'
}

export const getChainData = (chainId) => {
  const chainConfig = {
    solana: {
      tokenAddress: 'So11111111111111111111111111111111111111112', // SOL token
      searchQuery: 'BONK',
      chainIcon: '/chain-icons/solana.svg',
      pairSuffix: 'SOL',
      fallbackPairs: [
        { name: 'Solana', symbol: 'SOL', price: 245.67, age: '1d' },
        { name: 'Bonk', symbol: 'BONK', price: 0.000034, age: '12h' },
        { name: 'Jupiter', symbol: 'JUP', price: 0.87, age: '1mo' },
        { name: 'Raydium', symbol: 'RAY', price: 1.45, age: '18h' },
        { name: 'Serum', symbol: 'SRM', price: 0.234, age: '1yr' },
      ]
    },
    sui: {
      tokenAddress: '0x2::sui::SUI', // SUI token
      searchQuery: 'SUI',
      chainIcon: '/chain-icons/sui.svg',
      pairSuffix: 'SUI',
      fallbackPairs: [
        { name: 'Sui', symbol: 'SUI', price: 4.25, age: '2d' },
        { name: 'SUICUNE', symbol: 'SCNE', price: 0.045, age: '8h' },
        { name: 'DeepBook', symbol: 'DEEP', price: 0.078, age: '15h' },
        { name: 'Turbos', symbol: 'TURBO', price: 0.012, age: '3d' },
        { name: 'Cetus', symbol: 'CETUS', price: 0.156, age: '6h' },
      ]
    },
    ethereum: {
      tokenAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', // WETH
      searchQuery: 'ETH',
      chainIcon: '/chain-icons/ethereum.svg',
      pairSuffix: 'ETH',
      fallbackPairs: [
        { name: 'Ethereum', symbol: 'ETH', price: 3456.78, age: '1d' },
        { name: 'Uniswap', symbol: 'UNI', price: 12.45, age: '2h' },
        { name: 'PEPE', symbol: 'PEPE', price: 0.000018, age: '5h' },
        { name: 'Chainlink', symbol: 'LINK', price: 18.90, age: '12h' },
        { name: 'SHIBA INU', symbol: 'SHIB', price: 0.000024, age: '3h' },
      ]
    },
    base: {
      tokenAddress: 'base', 
      searchQuery: 'BASE',
      chainIcon: '/chain-icons/base.svg',
      pairSuffix: 'ETH',
      fallbackPairs: [
        { name: 'Brett', symbol: 'BRETT', price: 0.089, age: '4h' },
        { name: 'Aerodrome', symbol: 'AERO', price: 1.23, age: '1d' },
        { name: 'Degen', symbol: 'DEGEN', price: 0.0234, age: '6h' },
        { name: 'Base God', symbol: 'TOSHI', price: 0.00156, age: '2d' },
        { name: 'Coinbase', symbol: 'CB', price: 245.67, age: '8h' },
      ]
    },
    bsc: {
      tokenAddress: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', // WBNB
      searchQuery: 'BNB',
      chainIcon: '/chain-icons/bsc.svg',
      pairSuffix: 'BNB',
      fallbackPairs: [
        { name: 'BNB', symbol: 'BNB', price: 678.45, age: '1d' },
        { name: 'PancakeSwap', symbol: 'CAKE', price: 2.34, age: '3h' },
        { name: 'SafeMoon', symbol: 'SAFEMOON', price: 0.00045, age: '1h' },
        { name: 'Trust Wallet', symbol: 'TWT', price: 1.12, age: '8h' },
        { name: 'Venus', symbol: 'XVS', price: 8.90, age: '12h' },
      ]
    },
    polygon: {
      tokenAddress: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270', // WMATIC
      searchQuery: 'MATIC',
      chainIcon: '/chain-icons/polygon.svg',
      pairSuffix: 'MATIC',
      fallbackPairs: [
        { name: 'Polygon', symbol: 'MATIC', price: 0.89, age: '2d' },
        { name: 'QuickSwap', symbol: 'QUICK', price: 0.045, age: '5h' },
        { name: 'Aave', symbol: 'AAVE', price: 125.67, age: '1d' },
        { name: 'Curve', symbol: 'CRV', price: 0.78, age: '9h' },
        { name: 'SushiSwap', symbol: 'SUSHI', price: 1.23, age: '4h' },
      ]
    },
    arbitrum: {
      tokenAddress: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', // WETH
      searchQuery: 'ARB',
      chainIcon: '/chain-icons/arbitrum.svg',
      pairSuffix: 'ETH',
      fallbackPairs: [
        { name: 'Arbitrum', symbol: 'ARB', price: 0.67, age: '1d' },
        { name: 'GMX', symbol: 'GMX', price: 45.67, age: '2h' },
        { name: 'Camelot', symbol: 'GRAIL', price: 234.56, age: '6h' },
        { name: 'Radiant', symbol: 'RDNT', price: 0.234, age: '12h' },
        { name: 'Jones DAO', symbol: 'JONES', price: 1.89, age: '8h' },
      ]
    },
    avalanche: {
      tokenAddress: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7', // WAVAX
      searchQuery: 'AVAX',
      chainIcon: '/chain-icons/avalanche.svg',
      pairSuffix: 'AVAX',
      fallbackPairs: [
        { name: 'Avalanche', symbol: 'AVAX', price: 34.56, age: '1d' },
        { name: 'Trader Joe', symbol: 'JOE', price: 0.345, age: '3h' },
        { name: 'Pangolin', symbol: 'PNG', price: 0.089, age: '7h' },
        { name: 'Benqi', symbol: 'QI', price: 0.0123, age: '5h' },
        { name: 'Wonderland', symbol: 'TIME', price: 12.34, age: '10h' },
      ]
    }
  }
  
  return chainConfig[chainId] || chainConfig.solana
}
