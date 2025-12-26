// src/scripts/fetchBluefinTransactionSnapshots.js
// Fetch and save buy/sell transaction counts for each Bluefin pool
import fetch from 'node-fetch';

// Helper to fetch all Bluefin pools
async function fetchBluefinPools() {
  const bluefinApiUrl = 'https://swap.api.sui-prod.bluefin.io/api/v1/pools/info';
  const res = await fetch(bluefinApiUrl);
  const text = await res.text();
  const data = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error('Bluefin API did not return an array');
  return data;
}

// Helper to fetch swap transactions for a pool
async function fetchPoolSwaps(poolAddress) {
  const url = `https://swap.api.sui-prod.bluefin.io/api/v1/pool/transactions?pool=${poolAddress}&type=Swap`;
  const res = await fetch(url);
  if (!res.ok) return [];
  return await res.json();
}

// Main function to fetch and save transaction snapshots
async function fetchAndSaveTransactionSnapshots() {
  const pools = await fetchBluefinPools();
  const suiPools = pools.filter(pool => {
    const a = pool.tokenA?.info?.symbol;
    const b = pool.tokenB?.info?.symbol;
    return a === 'SUI' || b === 'SUI';
  });
  const snapshots = [];
  for (const pool of suiPools) {
    const poolId = pool.address;
    try {
      const swaps = await fetchPoolSwaps(poolId);
      const totalSwaps = Array.isArray(swaps) ? swaps.length : 0;
      snapshots.push({
        poolId,
        timestamp: Date.now(),
        totalSwaps,
        dexId: 'Bluefin',
      });
    } catch (err) {
      // Only log summary error
      console.error('Error fetching transactions for pool', poolId);
    }
  }
  // Save to MongoDB (transaction_snapshots collection)
  try {
    // Use shared clientPromise from src/lib/mongodb.js
    const clientPromise = (await import('../../lib/mongodb.js')).default;
    const client = await clientPromise;
    const DB_NAME = process.env.DB_NAME || 'dextracker';
    const COLLECTION_NAME = 'transaction_snapshots';
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);
    await collection.insertMany(snapshots);

  } catch (err) {
    console.error('Error saving transaction snapshots to MongoDB:', err);
  }
}

// Run once
fetchAndSaveTransactionSnapshots();
