// Bluefin pool details and transactions/ticks fetcher
import fetch from 'node-fetch';

// Fetch all Bluefin pools
async function fetchBluefinPools() {
  const bluefinApiUrl = 'https://swap.api.sui-prod.bluefin.io/api/v1/pools/info';

  const res = await fetch(bluefinApiUrl);

  let text = await res.text();
  try {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error('Bluefin API did not return an array');

    return data;
  } catch (err) {
    console.error('[ERROR] Failed to parse Bluefin pools response:', err);
    console.error('[ERROR] Response text:', text.slice(0, 500));
    throw err;
  }
}

// Fetch transactions for a pool
async function fetchBluefinPoolTransactions(poolAddress, type) {
  const url = `https://swap.api.sui-prod.bluefin.io/api/v1/pool/transactions?pool=${poolAddress}&type=${type}`;

  const res = await fetch(url);

  let text = await res.text();
  try {
    const data = JSON.parse(text);
    return data;
  } catch (err) {
    console.error(`[ERROR] Failed to parse transactions response for pool ${poolAddress}, type ${type}:`, err);
    console.error('[ERROR] Response text:', text.slice(0, 500));
    return null;
  }
}

// Fetch ticks (liquidity by price range) for a pool
async function fetchBluefinPoolTicks(poolAddress) {
  const url = `https://swap.api.sui-prod.bluefin.io/api/v1/pool/line/ticks?pool=${poolAddress}`;

  const res = await fetch(url);

  let text = await res.text();
  try {
    const data = JSON.parse(text);
    return data;
  } catch (err) {
    console.error(`[ERROR] Failed to parse ticks response for pool ${poolAddress}:`, err);
    console.error('[ERROR] Response text:', text.slice(0, 500));
    return [];
  }
}

// Main function to fetch pools and enrich with transactions/ticks
async function main() {
  try {

    const pools = await fetchBluefinPools();

    const suiPools = pools.filter(pool => {
      const a = pool.tokenA?.info?.symbol;
      const b = pool.tokenB?.info?.symbol;
      return a === 'SUI' || b === 'SUI';
    });

    const enrichedPools = [];
    for (const pool of suiPools) {
      const poolAddress = pool.address;

      // Fetch transactions (example: 'swap', 'add', 'remove')
      let transactions = {};
      for (const type of ['swap', 'add', 'remove']) {
        try {
          transactions[type] = await fetchBluefinPoolTransactions(poolAddress, type);

        } catch (err) {
          console.error(`[ERROR] Failed to fetch transactions for pool ${poolAddress}, type ${type}:`, err);
          transactions[type] = [];
        }
      }
      // Fetch ticks
      let ticks = [];
      try {
        ticks = await fetchBluefinPoolTicks(poolAddress);
        const totalTicks = Array.isArray(ticks) ? ticks.length : 0;
        if (Array.isArray(ticks) && ticks.length > 100) {

          ticks = ticks.slice(0, 100);
        } else {

        }
      } catch (err) {
        console.error(`[ERROR] Failed to fetch ticks for pool ${poolAddress}:`, err);
        ticks = [];
      }

      // Calculate market cap using circulatingSupply from tokenA or tokenB
      let circulatingSupply = '';
      let price = pool.price ?? '';
      if (pool.tokenA?.info?.circulatingSupply && !isNaN(Number(pool.tokenA.info.circulatingSupply)) && Number(pool.tokenA.info.circulatingSupply) > 0) {
        circulatingSupply = Number(pool.tokenA.info.circulatingSupply);
      } else if (pool.tokenB?.info?.circulatingSupply && !isNaN(Number(pool.tokenB.info.circulatingSupply)) && Number(pool.tokenB.info.circulatingSupply) > 0) {
        circulatingSupply = Number(pool.tokenB.info.circulatingSupply);
      }
      let mcap = '';
      if (price && circulatingSupply) {
        mcap = Number(price) * circulatingSupply;
      }

      // Calculate makers (unique addresses that added liquidity)
      let makers = 'N/A';
      if (Array.isArray(transactions.add)) {
        const uniqueMakers = new Set(transactions.add.map(tx => tx.sender).filter(Boolean));
        makers = uniqueMakers.size;
      }

      enrichedPools.push({
        metrics: {
          coinA: pool.tokenA?.info?.address || '',
          coinB: pool.tokenB?.info?.address || '',
          coinAName: pool.tokenA?.info?.symbol || pool.tokenA?.info?.name || '',
          coinBName: pool.tokenB?.info?.symbol || pool.tokenB?.info?.name || '',
          fee: pool.feeRate ?? '',
          tickSpacing: pool.config?.tickSpacing ?? '',
          poolId: pool.address ?? '',
          chainIcon: '/chain-icons/sui.svg',
          dexIcon: '/dex-icons/bluefin.svg',
          dexId: 'Bluefin',
          pairAddress: pool.address ?? '',
          aprDay: pool.day?.apr?.total ?? '',
          aprWeek: pool.week?.apr?.total ?? '',
          aprMonth: pool.month?.apr?.total ?? '',
          tvl: pool.tvl ?? '', // liquidity (TVL)
          liquidity: pool.tvl ?? '', // add explicit liquidity field
          volumeDay: pool.day?.volume ?? '', // daily volume
          volumeMonth: pool.month?.volume ?? '', // monthly volume
          price: pool.price ?? '',
          symbol: pool.symbol ?? '',
          rewards: pool.rewards ?? [],
          transactions,
          ticks,
          mcap,
          makers
        }
      });
    }
    // Save to MongoDB
    try {
      const { savePairsSnapshot } = await import('../../lib/savePairsSnapshot.js');
      await savePairsSnapshot(enrichedPools, 'Bluefin');

    } catch (err) {
      console.error('[ERROR] Error saving enriched Bluefin pools to MongoDB:', err);
    }
  } catch (err) {
    console.error('[ERROR] Error in Bluefin enrichment script:', err);
  }
}

main();
