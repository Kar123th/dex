import clientPromise from './mongodb.js';

const DB_NAME = 'dextracker';

export async function savePairsSnapshot(pairs, dexId) {
  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const collection = db.collection('pairs_snapshots');
  // Delete any existing document for this dex
  await collection.deleteMany({ dex: dexId });
  // Insert the new snapshot
  await collection.insertOne({
    dex: dexId,
    timestamp: new Date(),
    pairs,
  });
}
