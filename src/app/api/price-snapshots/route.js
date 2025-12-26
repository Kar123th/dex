import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

const DB_NAME = process.env.DB_NAME || 'dextracker';
const COLLECTION = 'price_snapshots';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const poolId = searchParams.get('poolId');
  const before = searchParams.get('before');

  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);

    if (!poolId || !before) {
      // Return latest snapshot for each pool
      // Aggregate: group by poolId, get latest timestamp
      const pipeline = [
        { $sort: { poolId: 1, timestamp: -1 } },
        { $group: {
            _id: "$poolId",
            doc: { $first: "$$ROOT" }
          }
        }
      ];
      const snapshots = await collection.aggregate(pipeline).toArray();
      // Return array of latest snapshots
      return NextResponse.json(snapshots.map(s => s.doc));
    }

    // Find the latest snapshot before the given timestamp for a pool
    const snapshot = await collection
      .find({ poolId, timestamp: { $lte: new Date(Number(before)) } })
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
