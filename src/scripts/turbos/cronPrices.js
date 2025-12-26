// Turbos SDK - Price Data Cron
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { Network, TurbosSdk } from 'turbos-clmm-sdk';
import cron from 'node-cron';

const turbosSdk = new TurbosSdk(Network.mainnet);
const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const turbosPoolConfigId = '0xc294552b2765353bcafa7c359cd28fd6bc237662e5db8f09877558d81669170c';

async function fetchTurbosPoolPrices() {
  try {
    // Get the pool config object
    const details = await client.getObject({ id: turbosPoolConfigId, options: { showContent: true } });
    const poolsTableId = details?.data?.content?.fields?.pools?.fields?.id?.id;
    if (!poolsTableId) {
      console.error('Could not find pools Table ID');
      return;
    }
    // Fetch all pool IDs from the Table
    const tableFields = await client.getDynamicFields({ parentId: poolsTableId });
    const dynamicFieldIds = tableFields.data.map(f => f.objectId);
    // Extract real pool object IDs from dynamic fields
    const realPoolIds = [];
    for (const dynId of dynamicFieldIds) {
      try {
        const dynObj = await client.getObject({ id: dynId, options: { showContent: true } });
        const poolId = dynObj?.data?.content?.fields?.value?.fields?.pool_id;
        if (poolId) {
          realPoolIds.push(poolId);
        }
      } catch (err) {
        console.error('Error extracting real pool id from dynamic field', dynId, err);
      }
    }
    // Filter pool IDs to only valid CLMM pool objects
    const validPoolIds = [];
    for (const poolId of realPoolIds) {
      try {
        const poolObj = await client.getObject({ id: poolId, options: { showContent: true } });
        const type = poolObj?.data?.content?.type;
        if (type && type.startsWith('0x91bfbc386a41afcfd9b2533058d7e915a1d3829089cc268ff4333d54d6339ca1::pool::Pool<')) {
          validPoolIds.push(poolId);
        }
      } catch (err) {
        console.error('Error checking pool type for', poolId, err);
      }
    }
    // Fetch SUI price from CoinGecko
    let suiUsdPrice = null;
    try {
      const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=sui&vs_currencies=usd');
      const data = await res.json();
      suiUsdPrice = data?.sui?.usd ? Number(data.sui.usd) : null;
    } catch (err) {
      console.error('Error fetching SUI price from CoinGecko:', err);
    }
    // Map price data for each valid pool
    const priceData = [];
    for (const poolId of validPoolIds) {
      try {
        const sdkPool = await turbosSdk.pool.getPool(poolId);
        if (sdkPool) {
          let price = (sdkPool.coin_a && sdkPool.coin_b && Number(sdkPool.coin_a) > 0) ? Number(sdkPool.coin_b) / Number(sdkPool.coin_a) : 'N/A';
          priceData.push({
            poolId: sdkPool.objectId ?? poolId,
            coinA: sdkPool.types?.[0] || '',
            coinB: sdkPool.types?.[1] || '',
            coinAName: sdkPool.types?.[0]?.split('::').pop() || '',
            coinBName: sdkPool.types?.[1]?.split('::').pop() || '',
            price,
            reserveA: sdkPool.coin_a ?? 0,
            reserveB: sdkPool.coin_b ?? 0,
            liquidity: sdkPool.liquidity ?? 0,
            liquidityUsd: (sdkPool.coin_a && suiUsdPrice) ? Number(sdkPool.coin_a) * suiUsdPrice : 'N/A',
            tickCurrent: sdkPool.tick_current_index?.fields?.bits ?? '',
            sqrtPrice: sdkPool.sqrt_price ?? '',
          });
        }
      } catch (sdkErr) {
        console.error('SDK error for pool', poolId, sdkErr);
      }
    }

    // Save to MongoDB
    try {
      const { savePairsSnapshot } = await import('../../lib/savePairsSnapshot.js');
      await savePairsSnapshot(priceData, 'Turbos');

    } catch (err) {
      console.error('Error saving price data to MongoDB:', err);
    }
  } catch (err) {
    console.error('Error fetching Turbos pool prices:', err);
  }
}

// Run every 5 minutes
cron.schedule('*/5 * * * *', () => {

  fetchTurbosPoolPrices();
});

// Run once on start
fetchTurbosPoolPrices();
