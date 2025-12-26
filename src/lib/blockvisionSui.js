// BlockVision Sui API integration utilities
// Usage: import { fetchSuiCoinDetail, fetchSuiCoinMarket, fetchSuiCoinOHLCV, fetchSuiCoinTrades } from '@/lib/blockvisionSui'

const API_KEY = process.env.NEXT_PUBLIC_BLOCKVISION_API_KEY;
const BASE_URL = 'https://api.blockvision.org/v2/sui/coin';

export async function fetchSuiCoinDetail(coinType) {
  const url = `${BASE_URL}/detail?coinType=${encodeURIComponent(coinType)}`;
  const resp = await fetch(url, {
    headers: { 'x-api-key': API_KEY, 'accept': 'application/json' },
    next: { revalidate: 60 }
  });
  if (!resp.ok) throw new Error('Failed to fetch Sui coin detail');
  return resp.json();
}

export async function fetchSuiCoinMarket(coinType) {
  const url = `${BASE_URL}/market/pro?coinType=${encodeURIComponent(coinType)}`;
  const resp = await fetch(url, {
    headers: { 'x-api-key': API_KEY, 'accept': 'application/json' },
    next: { revalidate: 60 }
  });
  if (!resp.ok) throw new Error('Failed to fetch Sui coin market data');
  return resp.json();
}

export async function fetchSuiCoinOHLCV({ token, interval = '5m', start }) {
  let url = `${BASE_URL}/ohlcv?token=${encodeURIComponent(token)}&interval=${interval}`;
  if (start) url += `&start=${start}`;
  const resp = await fetch(url, {
    headers: { 'x-api-key': API_KEY, 'accept': 'application/json' },
    next: { revalidate: 60 }
  });
  if (!resp.ok) throw new Error('Failed to fetch Sui OHLCV data');
  return resp.json();
}

export async function fetchSuiCoinTrades({ coinType, sender, type, cursor, limit = 20 }) {
  let url = `${BASE_URL}/trades?coinType=${encodeURIComponent(coinType)}`;
  if (sender) url += `&sender=${encodeURIComponent(sender)}`;
  if (type) url += `&type=${encodeURIComponent(type)}`;
  if (cursor) url += `&cursor=${encodeURIComponent(cursor)}`;
  if (limit) url += `&limit=${limit}`;
  const resp = await fetch(url, {
    headers: { 'x-api-key': API_KEY, 'accept': 'application/json' },
    next: { revalidate: 60 }
  });
  if (!resp.ok) throw new Error('Failed to fetch Sui trades');
  return resp.json();
}
