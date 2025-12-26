// API route for hot pairs by chain
import { NextResponse } from 'next/server';
import { getTokenLogoWithFallback } from '@/utils/tokenLogos';
import { isMemeToken, isCommonToken } from '@/utils/tokenUtils';

// Example: mock hot pairs data
const MOCK_PAIRS = [
  {
    address: '0x1234567890abcdef',
    symbol: 'PEPE',
    ticker: 'PEPE',
    name: 'Pepe',
    chainId: 'ethereum',
    boosted: true,
  },
  {
    address: '0xabcdef1234567890',
    symbol: 'BONK',
    ticker: 'BONK',
    name: 'Bonk',
    chainId: 'solana',
    boosted: false,
  },
  {
    address: '0x9876543210fedcba',
    symbol: 'WIF',
    ticker: 'WIF',
    name: 'dogwifhat',
    chainId: 'solana',
    boosted: false,
  },
  {
    address: '0xabcdefabcdefabcd',
    symbol: 'ETH',
    ticker: 'ETH',
    name: 'Ethereum',
    chainId: 'ethereum',
    boosted: false,
  },
  {
    address: '0x1111111111111111',
    symbol: 'SHIB',
    ticker: 'SHIB',
    name: 'Shiba Inu',
    chainId: 'ethereum',
    boosted: false,
  },
  {
    address: '0x2222222222222222',
    symbol: 'DOGE',
    ticker: 'DOGE',
    name: 'Dogecoin',
    chainId: 'ethereum',
    boosted: false,
  },
  {
    address: '0x3333333333333333',
    symbol: 'JUP',
    ticker: 'JUP',
    name: 'Jupiter',
    chainId: 'solana',
    boosted: false,
  },
  {
    address: '0x4444444444444444',
    symbol: 'PYTH',
    ticker: 'PYTH',
    name: 'Pyth Network',
    chainId: 'solana',
    boosted: false,
  },
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const chainId = searchParams.get('chainId') || 'all';

  // Filter by chain if not 'all'
  let pairs = chainId === 'all'
    ? MOCK_PAIRS
    : MOCK_PAIRS.filter(pair => pair.chainId === chainId);

  // Fetch logos for each token
  const pairsWithLogos = await Promise.all(
    pairs.map(async (pair) => {
      const logo = await getTokenLogoWithFallback(pair.symbol, pair.address, `/chain-icons/${pair.chainId}.svg`);
      return {
        ...pair,
        logo,
      };
    })
  );

  return NextResponse.json(pairsWithLogos);
}
