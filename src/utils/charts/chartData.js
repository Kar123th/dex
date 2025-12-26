// Chart data utilities
export const calculatePriceChange = (data) => {
  if (!data || data.length === 0) return { change: 0, changePercent: 0 };
  
  const firstPrice = data[0].close;
  const lastPrice = data[data.length - 1].close;
  const change = ((lastPrice - firstPrice) / firstPrice) * 100;
  
  return {
    change: change,
    changePercent: change
  };
};

export const generateVolumeData = (data) => {
  let seed = 54321;
  const seededRandom = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  return data.map(candle => ({
    time: candle.time,
    value: candle.volume || Math.floor(seededRandom() * 1000000 + 100000),
    color: candle.close > candle.open ? 
      'rgba(34, 197, 94, 0.3)' : 
      'rgba(239, 68, 68, 0.3)'
  }));
};

export const getOHLCVData = (data, currentPrice) => {
  if (!data || data.length === 0) return [];
  
  return [
    { label: "O", value: data[data.length - 1]?.open, color: "#ffffff" },
    { label: "H", value: data[data.length - 1]?.high, color: "#22c55e" },
    { label: "L", value: data[data.length - 1]?.low, color: "#ef4444" },
    { label: "C", value: currentPrice, color: currentPrice >= data[data.length - 1]?.open ? "#22c55e" : "#ef4444" }
  ];
};

export const formatVolumeDisplay = (volume) => {
  if (!volume || typeof volume !== 'number') return '0.00M';
  
  if (volume >= 1000000000) {
    return (volume / 1000000000).toFixed(2) + 'B';
  } else if (volume >= 1000000) {
    return (volume / 1000000).toFixed(2) + 'M';
  } else if (volume >= 1000) {
    return (volume / 1000).toFixed(2) + 'K';
  } else {
    return volume.toFixed(0);
  }
};
