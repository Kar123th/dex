import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { PairsService } from '@/lib/services/pairsService'

const pairsService = new PairsService()

// GET /api/pairs?chain=solana&page=1&limit=30&sort=volume
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('dextracker');
    const collection = db.collection('pairs_snapshots');
    const allDocs = await collection.find().sort({ timestamp: -1 }).toArray();
    return new Response(JSON.stringify({ documents: allDocs }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: 'MongoDB connection failed', message: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export const runtime = 'nodejs'
