// src/lib/savePriceSnapshots.js
// Save price snapshots to MongoDB
import clientPromise from './mongodb.js';

const DB_NAME = process.env.DB_NAME || 'dextracker';
const COLLECTION_NAME = 'price_snapshots';

export async function savePriceSnapshots(snapshots) {
  if (!Array.isArray(snapshots) || snapshots.length === 0) return;
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);
    // Save each pool price as a separate document
    const now = new Date().toISOString();
    const docs = snapshots.map(snap => ({
      ...snap,
      timestamp: now,
      dexId: snap.dexId || 'Bluefin',
    }));
    await collection.insertMany(docs);
  } catch (err) {
    console.error('MongoDB error in savePriceSnapshots:', err);
  }
}
