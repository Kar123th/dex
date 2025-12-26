// src/scripts/fetchCetusPools.js
// Fetch all Cetus CLMM pools and save to MongoDB
import { initCetusSDK } from '@cetusprotocol/cetus-sui-clmm-sdk';

const cetusClmmSDK = initCetusSDK({ network: 'mainnet' });

async function fetchCetusPools() {
  try {

    let batch;
    try {
      batch = await cetusClmmSDK.Pool.getPoolsWithPage([], 0, 100);

    } catch (sdkErr) {
      console.error('[ERROR] getPoolsWithPage failed:', sdkErr);
      return;
    }
    if (!Array.isArray(batch) || batch.length === 0) {
      console.error('[ERROR] No pools returned.');
      return;
    }
    const mappedPools = batch.map(pool => {
      // Calculate price using sqrtPrice if available
      let price = 'N/A';
      if (pool.sqrtPrice) {
        try {
          // SUI CLMM price calculation: price = (sqrtPrice^2) / 2^128
          const sqrtPrice = BigInt(pool.sqrtPrice);
          price = Number(sqrtPrice * sqrtPrice) / Number(2n ** 128n);
        } catch (err) {
          price = 'N/A';
        }
      } else if (pool.amountA && pool.amountB && Number(pool.amountA) > 0) {
        price = Number(pool.amountB) / Number(pool.amountA);
      }
      return {
        metrics: {
          coinA: pool.coinTypeA || '',
          coinB: pool.coinTypeB || '',
          coinAName: pool.coinTypeA?.split('::').pop() || '',
          coinBName: pool.coinTypeB?.split('::').pop() || '',
          fee: pool.feeRate ?? '',
          tickSpacing: pool.tickSpacing ?? '',
          poolId: pool.poolAddress ?? '',
          chainIcon: '/chain-icons/sui.svg',
          dexIcon: '/dex-icons/cetus.webp',
          dexId: 'Cetus',
          pairAddress: pool.poolAddress ?? '',
          reserveA: pool.amountA ?? 0,
          reserveB: pool.amountB ?? 0,
          price,
          priceRaw: (pool.amountA && pool.amountB && Number(pool.amountA) > 0) ? Number(pool.amountB) / Number(pool.amountA) : 'N/A',
          liquidity: pool.liquidity ?? 'N/A',
          sqrtPrice: pool.sqrtPrice ?? '',
          tickCurrent: pool.currentTick ?? '',
          rewards: pool.rewards ?? [],
        },
        raw: pool // Add the full raw response for each pool
      };
    });

    // Save to MongoDB
    try {
      const { savePairsSnapshot } = await import('../../lib/savePairsSnapshot.js');
      await savePairsSnapshot(mappedPools, 'Cetus');

    } catch (err) {
      console.error('Error saving Cetus pools to MongoDB:', err);
    }
  } catch (err) {
    console.error('Error fetching Cetus pools:', err);
  }
}

try {
  fetchCetusPools();
} catch (err) {
  console.error('Top-level error:', err);
}
