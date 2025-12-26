// src/scripts/fetchBluefinPriceSnapshots.js
// Fetch Bluefin pools and save price snapshots for each pool
import fetch from 'node-fetch';

async function fetchBluefinPools() {
  const bluefinApiUrl = 'https://swap.api.sui-prod.bluefin.io/api/v1/pools/info';
  const res = await fetch(bluefinApiUrl);
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error('Bluefin API did not return an array');
    return data;
  } catch (err) {
    console.error('[ERROR] Failed to parse Bluefin pools response:', err);
    console.error('[ERROR] Response text:', text.slice(0, 500));
    return [];
  }
}

async function saveBluefinPriceSnapshots(pools) {
  try {
    const snapshots = pools.map(pool => {
      const price = pool.price ?? null;
      const poolId = pool.address ?? null;
      if (!price || !poolId) return null;
      return {
        poolId,
        price: Number(price),
        timestamp: new Date().toISOString(),
        dexId: 'Bluefin'
      };
    }).filter(Boolean);
    if (snapshots.length === 0) {

      return;
    }
    const { savePriceSnapshots } = await import('../../lib/savePriceSnapshots.js');
    await savePriceSnapshots(snapshots);

  } catch (err) {
    console.error('[ERROR] Error saving Bluefin price snapshots:', err);
  }
}

async function main() {
  const pools = await fetchBluefinPools();
  // Only SUI pools
  const suiPools = pools.filter(pool => {
    const a = pool.tokenA?.info?.symbol;
    const b = pool.tokenB?.info?.symbol;
    return a === 'SUI' || b === 'SUI';
  });
  await saveBluefinPriceSnapshots(suiPools);
}

main();
