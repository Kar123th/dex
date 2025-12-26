import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

const DB_NAME = process.env.DB_NAME || 'dextracker';
const COLLECTION = 'transaction_snapshots';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const poolId = searchParams.get('poolId');
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);
    if (!poolId) {
      // Return latest snapshot for each pool
      const pipeline = [
        { $sort: { poolId: 1, timestamp: -1 } },
        { $group: {
            _id: "$poolId",
            doc: { $first: "$$ROOT" }
          }
        }
      ];
      const snapshots = await collection.aggregate(pipeline).toArray();
      return NextResponse.json(snapshots.map(s => s.doc));
    }
    // Return latest snapshot for a specific pool
    const snapshot = await collection
      .find({ poolId })
      .sort({ timestamp: -1 })
      .limit(1)
      .toArray();
    if (!snapshot.length) {
      return NextResponse.json({}, { status: 404 });
    }
    return NextResponse.json(snapshot[0]);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
