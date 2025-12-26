// Token logo fetching utilities using multiple free APIs

const TOKEN_LOGO_CACHE = new Map();
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

// Enhanced caching with localStorage persistence
const getCachedLogo = (cacheKey) => {
  // Check memory cache first
  const memoryCache = TOKEN_LOGO_CACHE.get(cacheKey);
  if (memoryCache && (Date.now() - memoryCache.timestamp < CACHE_EXPIRY)) {
    return memoryCache.url;
  }

  // Check localStorage as fallback
  try {
    const storageKey = `tokenLogo_${cacheKey}`;
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Date.now() - parsed.timestamp < CACHE_EXPIRY) {
        // Restore to memory cache
        TOKEN_LOGO_CACHE.set(cacheKey, parsed);
        return parsed.url;
      } else {
        // Clean expired entry
        localStorage.removeItem(storageKey);
      }
    }
  } catch (error) {
    // Ignore localStorage errors
  }

  return null;
};

const setCachedLogo = (cacheKey, url) => {
  const cacheData = {
    url,
    timestamp: Date.now()
  };

  // Set in memory cache
  TOKEN_LOGO_CACHE.set(cacheKey, cacheData);

  // Set in localStorage for persistence
  try {
    const storageKey = `tokenLogo_${cacheKey}`;
    localStorage.setItem(storageKey, JSON.stringify(cacheData));
  } catch (error) {
    // Ignore localStorage errors (might be full or disabled)
  }
};

// CoinGecko API (free tier)
const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

// Alternative APIs for logos
const LOGO_APIS = [
  {
    name: 'coingecko',
    getLogoUrl: async (symbol, address) => {
      try {
        // First try to get token info by contract address
        if (address) {
          const response = await fetch(
            `${COINGECKO_BASE_URL}/coins/ethereum/contract/${address}`,
            { 
              headers: { 'Accept': 'application/json' },
              cache: 'force-cache'
            }
          );
          if (response.ok) {
            const data = await response.json();
            return data.image?.large || data.image?.small;
          }
        }

        // Fallback to search by symbol
        const searchResponse = await fetch(
          `${COINGECKO_BASE_URL}/search?query=${symbol}`,
          { 
            headers: { 'Accept': 'application/json' },
            cache: 'force-cache'
          }
        );
        
        if (searchResponse.ok) {
          const searchData = await searchResponse.json();
          const coin = searchData.coins?.find(c => 
            c.symbol.toLowerCase() === symbol.toLowerCase()
          );
          
          if (coin) {
            return coin.large || coin.small;
          }
        }
      } catch (error) {
        console.warn(`CoinGecko API error for ${symbol}:`, error);
      }
      return null;
    }
  },
  {
    name: 'cryptocompare',
    getLogoUrl: async (symbol) => {
      try {
        const response = await fetch(
          `https://min-api.cryptocompare.com/data/coin/generalinfo?fsyms=${symbol}&tsym=USD`,
          { 
            headers: { 'Accept': 'application/json' },
            cache: 'force-cache'
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          const coinData = data.Data?.[0];
          if (coinData?.CoinInfo?.ImageUrl) {
            return `https://www.cryptocompare.com${coinData.CoinInfo.ImageUrl}`;
          }
        }
      } catch (error) {
        console.warn(`CryptoCompare API error for ${symbol}:`, error);
      }
      return null;
    }
  },
  {
    name: 'coinpaprika',
    getLogoUrl: async (symbol) => {
      try {
        const response = await fetch(
          `https://api.coinpaprika.com/v1/coins`,
          { 
            headers: { 'Accept': 'application/json' },
            cache: 'force-cache'
          }
        );
        
        if (response.ok) {
          const coins = await response.json();
          const coin = coins.find(c => 
            c.symbol.toLowerCase() === symbol.toLowerCase()
          );
          
          if (coin) {
            return `https://static.coinpaprika.com/coin/${coin.id}/logo.png`;
          }
        }
      } catch (error) {
        console.warn(`CoinPaprika API error for ${symbol}:`, error);
      }
      return null;
    }
  }
];

// Generic logo URLs based on symbol (as fallback)
const getGenericLogoUrl = (symbol) => {
  const cleanSymbol = symbol.toLowerCase().replace(/[^a-z0-9]/g, '');
  return [
    `https://cryptologos.cc/logos/${cleanSymbol}-${symbol.toLowerCase()}-logo.png`,
    `https://assets.coingecko.com/coins/images/1/large/${cleanSymbol}.png`,
    `https://coinicons-api.vercel.app/api/icon/${symbol.toLowerCase()}`,
  ];
};

// Main function to get token logo
export const getTokenLogo = async (symbol, address = null, chainId = 'ethereum') => {
  if (!symbol) return null;

  const cacheKey = `${symbol.toLowerCase()}_${address || 'no-address'}_${chainId}`;
  
  // Check enhanced cache first
  const cached = getCachedLogo(cacheKey);
  if (cached) {
    return cached;
  }

  // Try direct logo URLs first (faster)
  const directUrls = getDirectLogoUrls(symbol);
  for (const url of directUrls) {
    const imageExists = await verifyImageUrl(url);
    if (imageExists) {
      setCachedLogo(cacheKey, url);
      return url;
    }
  }

  // Try each API in sequence
  for (const api of LOGO_APIS) {
    try {
      const logoUrl = await api.getLogoUrl(symbol, address);
      if (logoUrl) {
        // Verify the image exists
        const imageExists = await verifyImageUrl(logoUrl);
        if (imageExists) {
          setCachedLogo(cacheKey, logoUrl);
          return logoUrl;
        }
      }
    } catch (error) {
      console.warn(`Error fetching from ${api.name}:`, error);
      continue;
    }
  }

  // Try generic URLs as final fallback
  const genericUrls = getGenericLogoUrl(symbol);
  for (const url of genericUrls) {
    const imageExists = await verifyImageUrl(url);
    if (imageExists) {
      setCachedLogo(cacheKey, url);
      return url;
    }
  }

  // Cache null result to avoid repeated API calls
  setCachedLogo(cacheKey, null);

  return null;
};

// Direct logo URLs (most likely to work)
const getDirectLogoUrls = (symbol) => {
  const cleanSymbol = symbol.toLowerCase().replace(/[^a-z0-9]/g, '');
  return [
    // TrustWallet assets
    `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0x${cleanSymbol}/logo.png`,
    // CoinGecko direct
    `https://assets.coingecko.com/coins/images/${getCommonTokenId(symbol)}/large/${cleanSymbol}.png`,
    // Binance assets
    `https://bin.bnbstatic.com/image/admin_mgs_image_upload/20220218/94c47461-cc4b-4cae-9b69-5d8b6b6c8d7c.png`,
    // Common service
    `https://cryptologos.cc/logos/${cleanSymbol}-${symbol.toLowerCase()}-logo.png?v=025`,
  ];
};

// Common token IDs for CoinGecko
const getCommonTokenId = (symbol) => {
  const commonIds = {
    'BTC': 1,
    'ETH': 279,
    'USDT': 825,
    'USDC': 3408,
    'BNB': 1839,
    'SOL': 4128,
    'ADA': 2010,
    'DOGE': 5,
    'MATIC': 4713,
    'SHIB': 11939,
    'LINK': 1975,
    'UNI': 7083,
  };
  return commonIds[symbol.toUpperCase()] || 1;
};

// Verify if an image URL is valid (with timeout)
const verifyImageUrl = async (url) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
    
    const response = await fetch(url, { 
      method: 'HEAD',
      cache: 'force-cache',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response.ok && response.headers.get('content-type')?.startsWith('image/');
  } catch {
    return false;
  }
};

// Preload common token logos
export const preloadCommonTokens = async () => {
  const commonTokens = [
    { symbol: 'BTC', address: null },
    { symbol: 'ETH', address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' },
    { symbol: 'USDC', address: '0xA0b86a33E6441b25897d90d6b95e7C62Fd9EeA62' },
    { symbol: 'USDT', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7' },
    { symbol: 'SOL', address: null },
    { symbol: 'WETH', address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' },
  ];

  // Load in background without blocking
  setTimeout(async () => {
    for (const token of commonTokens) {
      await getTokenLogo(token.symbol, token.address);
    }
  }, 1000);
};

// Get logo with fallback chain
export const getTokenLogoWithFallback = async (symbol, address, chainIcon) => {
  const logo = await getTokenLogo(symbol, address);
  return logo || chainIcon || "/chain-icons/ethereum.svg";
};

// Batch load multiple token logos
export const batchLoadTokenLogos = async (tokens) => {
  const promises = tokens.map(token => 
    getTokenLogo(token.symbol, token.address).catch(() => null)
  );
  
  return await Promise.allSettled(promises);
};
