
// Turbos SDK
import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { Network, TurbosSdk } from 'turbos-clmm-sdk';


const turbosSdk = new TurbosSdk(Network.mainnet);
const client = new SuiClient({ url: getFullnodeUrl('mainnet') });
const turbosPoolConfigId = '0xc294552b2765353bcafa7c359cd28fd6bc237662e5db8f09877558d81669170c';


async function fetchTurbosPoolIDs() {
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
        // PoolSimpleInfo is in dynObj.data.content.fields.value.fields.pool_id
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

    // Map details for each valid pool
    const mappedPools = [];
    for (const poolId of validPoolIds) {
      let metrics = null;
      let fullResponse = null;
      try {
        // Try SDK first
        const sdkPool = await turbosSdk.pool.getPool(poolId);
        if (sdkPool) {
          // Calculate liquidityUsd using reserveA * SUI price
          let liquidityUsd = 'N/A';
          if (sdkPool.coin_a && suiUsdPrice) {
            liquidityUsd = Number(sdkPool.coin_a) * suiUsdPrice;
          }
          // Show liquidity only if there is liquidity at the current tick
          let activeLiquidity = 0;
          if (sdkPool.liquidityMap && sdkPool.tick_current_index?.fields?.bits !== undefined) {
            const tickIdx = sdkPool.tick_current_index.fields.bits;
            activeLiquidity = sdkPool.liquidityMap[tickIdx] ?? 0;
          } else if (sdkPool.liquidity !== undefined) {
            activeLiquidity = sdkPool.liquidity;
          }
          metrics = {
            coinA: sdkPool.types?.[0] || '',
            coinB: sdkPool.types?.[1] || '',
            coinAName: sdkPool.types?.[0]?.split('::').pop() || '',
            coinBName: sdkPool.types?.[1]?.split('::').pop() || '',
            fee: sdkPool.fee ?? '',
            tickSpacing: sdkPool.tick_spacing ?? '',
            poolId: sdkPool.objectId ?? poolId,
            poolKey: sdkPool.id?.id ?? '',
            chainIcon: '/chain-icons/sui.svg',
            dexIcon: '/dex-icons/turbos.jpg',
            dexId: 'Turbos',
            pairAddress: sdkPool.objectId ?? poolId,
            reserveA: sdkPool.coin_a ?? 0,
            reserveB: sdkPool.coin_b ?? 0,
            price: (sdkPool.coin_a && sdkPool.coin_b && Number(sdkPool.coin_a) > 0) ? Number(sdkPool.coin_b) / Number(sdkPool.coin_a) : 'N/A',
            liquidity: activeLiquidity,
            liquidityUsd,
            sqrtPrice: sdkPool.sqrt_price ?? '',
            tickCurrent: sdkPool.tick_current_index?.fields?.bits ?? '',
            protocolFeesA: sdkPool.protocol_fees_a ?? '',
            protocolFeesB: sdkPool.protocol_fees_b ?? '',
            rewards: sdkPool.reward_infos ?? [],
          };
          fullResponse = sdkPool;
        }
      } catch (sdkErr) {
        console.error('SDK error for pool', poolId, sdkErr);
      }
      if (!metrics) {
        // Fallback to SuiClient logic
        try {
          const poolDetails = await client.getObject({ id: poolId, options: { showContent: true } });
          const valueFields = poolDetails?.data?.content?.fields?.value?.fields;
          // Fetch coin_a and coin_b balance objects
          let reserveA = 0;
          let reserveB = 0;
          try {
            const coinAObjId = valueFields?.coin_a?.fields?.id?.id;
            const coinBObjId = valueFields?.coin_b?.fields?.id?.id;
            if (coinAObjId) {
              const coinAObj = await client.getObject({ id: coinAObjId, options: { showContent: true } });
              reserveA = coinAObj?.data?.content?.fields?.value ?? coinAObj?.data?.content?.fields?.amount ?? 0;
            }
            if (coinBObjId) {
              const coinBObj = await client.getObject({ id: coinBObjId, options: { showContent: true } });
              reserveB = coinBObj?.data?.content?.fields?.value ?? coinBObj?.data?.content?.fields?.amount ?? 0;
            }
          } catch (err) {
            console.error('Error fetching coin_a/coin_b balance objects for', poolId, err);
          }
          // Calculate price (simple ratio, assumes stable pool)
          let price = 'N/A';
          if (reserveA && reserveB && Number(reserveA) > 0) {
            price = Number(reserveB) / Number(reserveA);
          }
          // Calculate liquidityUsd using reserveA * SUI price
          let liquidityUsd = 'N/A';
          if (reserveA && suiUsdPrice) {
            liquidityUsd = Number(reserveA) * suiUsdPrice;
          }
          // Calculate liquidity (sum of reserves, for stable pool)
          let liquidity = 'N/A';
          if (reserveA && reserveB) {
            liquidity = Number(reserveA) + Number(reserveB);
          }
          metrics = {
            coinA: valueFields?.coin_type_a?.fields?.name || '',
            coinB: valueFields?.coin_type_b?.fields?.name || '',
            coinAName: valueFields?.coin_type_a?.fields?.name?.split('::').pop() || valueFields?.coin_type_a?.fields?.name || '',
            coinBName: valueFields?.coin_type_b?.fields?.name?.split('::').pop() || valueFields?.coin_type_b?.fields?.name || '',
            fee: valueFields?.fee ?? '',
            tickSpacing: valueFields?.tick_spacing ?? '',
            poolId: valueFields?.pool_id ?? poolId,
            poolKey: valueFields?.pool_key ?? '',
            chainIcon: '/chain-icons/sui.svg',
            dexIcon: '/dex-icons/turbos.jpg',
            dexId: 'Turbos',
            pairAddress: valueFields?.pool_id ?? poolId,
            reserveA,
            reserveB,
            price,
            liquidity,
            liquidityUsd
          };
          fullResponse = poolDetails;
        } catch (err) {
          console.error('Error fetching pool details for', poolId, err);
        }
      }
      if (metrics) {
        mappedPools.push({ metrics, fullResponse });
      }
    }


    // Save to MongoDB
    try {
      const { savePairsSnapshot } = await import('../../lib/savePairsSnapshot.js');
      await savePairsSnapshot(mappedPools, 'Turbos');

    } catch (err) {
      console.error('Error saving pools to MongoDB:', err);
    }
  } catch (err) {
    console.error('Error fetching Turbos pool IDs:', err);
  }
}

fetchTurbosPoolIDs();

