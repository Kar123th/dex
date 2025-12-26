// Utility to load Bluefin market and candle data in the browser
export async function getBluefinMarketBySymbol(symbol) {
  const res = await fetch('/bluefin_markets.json');
  const markets = await res.json();
  return markets.find(m => m.symbol === symbol);
}

export async function getBluefinCandles(symbol, interval = '5m') {
  // For demo, only USDC/SUI 5m candles are available
  // In production, you would fetch `/api/bluefin/candles?symbol=...`
  if (symbol === 'SUI-PERP' || symbol === 'USDC-SUI') {
    const res = await fetch('/bluefin_usdc_sui_5m_candles.json');
    const data = await res.json();
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.data)) return data.data;
    return [];
  }
  // Add more symbol/filename logic as needed
  return [];
}
