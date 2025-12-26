/**
 * Example Implementation: Premium API Endpoints
 * 
 * This shows how to implement authentication and premium endpoints
 * as documented in your API docs.
 */

// middleware/apiAuth.js
export function requireApiKey(handler) {
  return async (request) => {
    const apiKey = request.headers.get('x-api-key');
    
    if (!apiKey) {
      return new Response(
        JSON.stringify({ 
          error: 'Unauthorized', 
          message: 'API key is required' 
        }),
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    // Validate API key against your database
    const isValid = await validateApiKey(apiKey);
    
    if (!isValid) {
      return new Response(
        JSON.stringify({ 
          error: 'Unauthorized', 
          message: 'Invalid API key' 
        }),
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    // Check rate limits
    const rateLimit = await checkRateLimit(apiKey);
    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded', 
          message: 'Please try again later',
          retryAfter: rateLimit.retryAfter 
        }),
        { 
          status: 429,
          headers: { 
            'Content-Type': 'application/json',
            'Retry-After': rateLimit.retryAfter.toString()
          }
        }
      );
    }
    
    // Continue to handler
    return handler(request, { apiKey });
  };
}

async function validateApiKey(apiKey) {
  // TODO: Implement - Check against your database
  // Example:
  // const user = await db.collection('api_keys').findOne({ key: apiKey, active: true });
  // return !!user;
  
  // For now, accept any key (REMOVE IN PRODUCTION!)
  return true;
}

async function checkRateLimit(apiKey) {
  // TODO: Implement rate limiting
  // Example using Redis or MongoDB
  
  return {
    allowed: true,
    retryAfter: 0
  };
}

// ==========================================
// Example: Hot Pairs Endpoint (Premium)
// File: src/app/api/pairs/hot/route.js
// ==========================================

/*
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { requireApiKey } from '@/middleware/apiAuth';

async function getHotPairs(request, { apiKey }) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const client = await clientPromise;
    const db = client.db('dextracker');
    const collection = db.collection('pairs_snapshots');
    
    // Get hot pairs based on volume and price change
    const hotPairs = await collection
      .aggregate([
        { $sort: { timestamp: -1 } },
        {
          $group: {
            _id: "$poolId",
            doc: { $first: "$$ROOT" }
          }
        },
        { $replaceRoot: { newRoot: "$doc" } },
        {
          $addFields: {
            hotScore: {
              $add: [
                { $multiply: ["$volume24h", 0.7] },
                { $multiply: [{ $abs: "$priceChange24h" }, 1000000] }
              ]
            }
          }
        },
        { $sort: { hotScore: -1 } },
        { $limit: limit },
        { $project: { hotScore: 0 } }
      ])
      .toArray();
    
    return NextResponse.json(hotPairs);
    
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}

export const GET = requireApiKey(getHotPairs);
*/

// ==========================================
// Example: Candles Endpoint (Premium)
// File: src/app/api/candles/route.js
// ==========================================

/*
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { requireApiKey } from '@/middleware/apiAuth';

// Interval mappings
const INTERVALS = {
  '5m': 5 * 60 * 1000,
  '15m': 15 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '4h': 4 * 60 * 60 * 1000,
  '1d': 24 * 60 * 60 * 1000,
};

async function getCandles(request, { apiKey }) {
  try {
    const { searchParams } = new URL(request.url);
    const poolId = searchParams.get('poolId');
    const interval = searchParams.get('interval');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    if (!poolId) {
      return NextResponse.json(
        { error: 'poolId is required' },
        { status: 400 }
      );
    }
    
    if (!interval || !INTERVALS[interval]) {
      return NextResponse.json(
        { error: 'Invalid interval. Use: 5m, 15m, 1h, 4h, 1d' },
        { status: 400 }
      );
    }
    
    const intervalMs = INTERVALS[interval];
    
    const client = await clientPromise;
    const db = client.db('dextracker');
    const collection = db.collection('price_snapshots');
    
    const candles = await collection
      .aggregate([
        { $match: { poolId } },
        { $sort: { timestamp: -1 } },
        {
          $addFields: {
            tsDate: {
              $cond: [
                { $eq: [{ $type: "$timestamp" }, "date"] },
                "$timestamp",
                { $dateFromString: { dateString: "$timestamp" } }
              ]
            }
          }
        },
        {
          $group: {
            _id: {
              $toDate: {
                $subtract: [
                  { $toLong: "$tsDate" },
                  { $mod: [{ $toLong: "$tsDate" }, intervalMs] }
                ]
              }
            },
            open: { $first: "$price" },
            high: { $max: "$price" },
            low: { $min: "$price" },
            close: { $last: "$price" },
            volume: { $sum: 0 } // Add volume if available
          }
        },
        { $sort: { _id: 1 } },
        { $limit: limit }
      ])
      .toArray();
    
    const formattedCandles = candles.map(c => ({
      time: Math.floor(new Date(c._id).getTime() / 1000),
      open: Number(c.open),
      high: Number(c.high),
      low: Number(c.low),
      close: Number(c.close),
      volume: c.volume
    }));
    
    return NextResponse.json(formattedCandles);
    
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}

export const GET = requireApiKey(getCandles);
*/

// ==========================================
// Example: API Keys Management
// ==========================================

/*
Create a MongoDB collection for API keys:

{
  "_id": ObjectId("..."),
  "key": "sk_live_abc123...",
  "userId": "user123",
  "name": "My App",
  "tier": "premium",
  "rateLimit": 1000,
  "ratePeriod": 60,
  "active": true,
  "createdAt": ISODate("..."),
  "lastUsed": ISODate("...")
}

Create indexes:
db.api_keys.createIndex({ key: 1 }, { unique: true })
db.api_keys.createIndex({ userId: 1 })
db.api_keys.createIndex({ active: 1 })
*/

// ==========================================
// Testing Premium Endpoints
// ==========================================

/*
Test with curl:

# Hot Pairs
curl -H "x-api-key: your_key_here" \
  "http://localhost:3000/api/pairs/hot?limit=10"

# Candles
curl -H "x-api-key: your_key_here" \
  "http://localhost:3000/api/candles?poolId=0x123&interval=5m&limit=50"

# Without API key (should get 401)
curl "http://localhost:3000/api/pairs/hot"

Test in JavaScript:

const response = await fetch('http://localhost:3000/api/pairs/hot', {
  headers: {
    'x-api-key': 'your_key_here'
  }
});
const data = await response.json();

*/
