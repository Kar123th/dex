// Simple WebSocket server for price, transaction, and candlestick updates, //deployed separately from main app
import { createServer } from "http";
import { WebSocketServer } from "ws";
import { MongoClient } from "mongodb";

import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.WS_PORT || 4001;
const MONGO_URI = process.env.MONGODB_URI;

const DB_NAME = process.env.DB_NAME || "dextracker";
const COLLECTION = process.env.PRICE_COLLECTION || "price_snapshots";
const TX_COLLECTION = process.env.TX_COLLECTION || "transaction_snapshots";
const HOST = process.env.WS_HOST || "localhost";

const server = createServer();
const wss = new WebSocketServer({ server, host: HOST });

let mongoClient;

async function startMongo() {
  if (!mongoClient) {
    mongoClient = await MongoClient.connect(MONGO_URI);
  }
  return mongoClient.db(DB_NAME).collection(COLLECTION);
}

// Helper to get candlesticks
async function getCandles(poolId, intervalMs, limit = 50) {
  const collection = await startMongo();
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
              { $dateFromString: { dateString: "$timestamp" } },
            ],
          },
        },
      },
      {
        $group: {
          _id: {
            $toDate: {
              $subtract: [
                { $toLong: "$tsDate" },
                { $mod: [{ $toLong: "$tsDate" }, intervalMs] },
              ],
            },
          },
          open: { $first: "$price" },
          high: { $max: "$price" },
          low: { $min: "$price" },
          close: { $last: "$price" },
          volume: { $sum: 0 }, // Placeholder
        },
      },
      { $sort: { _id: 1 } },
      { $limit: limit },
    ])
    .toArray();

  return candles.map((c) => ({
    time: Math.floor(new Date(c._id).getTime() / 1000),
    open: Number(c.open),
    high: Number(c.high),
    low: Number(c.low),
    close: Number(c.close),
    volume: c.volume,
  }));
}

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ type: "info", message: "Connected to WebSocket" }));

  (async () => {
    try {
      const collection = await startMongo();
      // Get latest price snapshots
      const pipeline = [
        { $sort: { poolId: 1, timestamp: -1 } },
        {
          $group: {
            _id: "$poolId",
            doc: { $first: "$$ROOT" },
          },
        },
      ];
      const snapshots = await collection.aggregate(pipeline).toArray();
      const intervals = [
        5 * 60 * 1000,
        60 * 60 * 1000,
        6 * 60 * 60 * 1000,
        24 * 60 * 60 * 1000,
      ];
      const batch = await Promise.all(
        snapshots.map(async (s) => {
          const doc = s.doc;
          const poolId = doc.poolId;
          const now = new Date(doc.timestamp).getTime();
          const [snap5m, snap1h, snap6h, snap24h] = await Promise.all(
            intervals.map(async (msAgo) => {
              const before = new Date(now - msAgo);
              const cursor = collection
                .find({
                  poolId,
                  timestamp: { $lte: before.toISOString() },
                })
                .sort({ timestamp: -1 })
                .limit(1);
              const docs = await cursor.toArray();
              return docs[0] || null;
            })
          );
          const priceNum = Number(doc.price);
          let priceChange5m = null,
            priceChange1h = null,
            priceChange6h = null,
            priceChange24h = null;
          if (snap5m && typeof snap5m.price === "number")
            priceChange5m = ((priceNum - snap5m.price) / snap5m.price) * 100;
          if (snap1h && typeof snap1h.price === "number")
            priceChange1h = ((priceNum - snap1h.price) / snap1h.price) * 100;
          if (snap6h && typeof snap6h.price === "number")
            priceChange6h = ((priceNum - snap6h.price) / snap6h.price) * 100;
          if (snap24h && typeof snap24h.price === "number")
            priceChange24h = ((priceNum - snap24h.price) / snap24h.price) * 100;
          return {
            poolId,
            price: priceNum,
            priceChange5m,
            priceChange1h,
            priceChange6h,
            priceChange24h,
            timestamp: doc.timestamp,
            dexId: doc.dexId || "Bluefin",
          };
        })
      );
      ws.send(
        JSON.stringify({
          type: "price_update",
          data: { snapshots: batch },
        })
      );

      // Send latest transaction snapshots
      const txCollection = (await MongoClient.connect(MONGO_URI))
        .db(DB_NAME)
        .collection(TX_COLLECTION);
      const txPipeline = [
        { $sort: { poolId: 1, timestamp: -1 } },
        { $group: { _id: "$poolId", doc: { $first: "$$ROOT" } } },
      ];
      const txSnapshots = await txCollection.aggregate(txPipeline).toArray();
      ws.send(
        JSON.stringify({
          type: "transaction_update",
          data: { snapshots: txSnapshots.map((s) => s.doc) },
        })
      );

      // Send candlestick data for each pool
      for (const s of snapshots) {
        const candles = await getCandles(s.doc.poolId, 5 * 60 * 1000, 50); // 5-min candles
        ws.send(
          JSON.stringify({
            type: "candlestick_update",
            data: { poolId: s.doc.poolId, candles },
          })
        );
      }
    } catch (err) {
      console.error("Error on connect:", err.message);
    }
  })();
});

async function watchSnapshots() {
  const collection = await startMongo();
  const changeStream = collection.watch([
    { $match: { operationType: "insert" } },
  ]);
  changeStream.on("change", async (change) => {
    const doc = change.fullDocument;
    const poolId = doc.poolId;
    if (!poolId) return;
    const now = new Date(doc.timestamp).getTime();
    const intervals = [
      5 * 60 * 1000,
      60 * 60 * 1000,
      6 * 60 * 60 * 1000,
      24 * 60 * 60 * 1000,
    ];
    const [snap5m, snap1h, snap6h, snap24h] = await Promise.all(
      intervals.map(async (msAgo) => {
        const before = new Date(now - msAgo);
        const cursor = collection
          .find({
            poolId,
            timestamp: { $lte: before.toISOString() },
          })
          .sort({ timestamp: -1 })
          .limit(1);
        const docs = await cursor.toArray();
        return docs[0] || null;
      })
    );
    const priceNum = Number(doc.price);
    let priceChange5m = null,
      priceChange1h = null,
      priceChange6h = null,
      priceChange24h = null;
    if (snap5m && typeof snap5m.price === "number")
      priceChange5m = ((priceNum - snap5m.price) / snap5m.price) * 100;
    if (snap1h && typeof snap1h.price === "number")
      priceChange1h = ((priceNum - snap1h.price) / snap1h.price) * 100;
    if (snap6h && typeof snap6h.price === "number")
      priceChange6h = ((priceNum - snap6h.price) / snap6h.price) * 100;
    if (snap24h && typeof snap24h.price === "number")
      priceChange24h = ((priceNum - snap24h.price) / snap24h.price) * 100;

    // Send price update
    const msg = JSON.stringify({
      type: "price_update",
      data: {
        poolId,
        price: priceNum,
        priceChange5m,
        priceChange1h,
        priceChange6h,
        priceChange24h,
        timestamp: doc.timestamp,
        dexId: doc.dexId || "Bluefin",
      },
    });
    wss.clients.forEach((client) => {
      if (client.readyState === 1) client.send(msg);
    });

    // Send updated candlestick data
    const candles = await getCandles(poolId, 5 * 60 * 1000, 50);
    const candleMsg = JSON.stringify({
      type: "candlestick_update",
      data: { poolId, candles },
    });
    wss.clients.forEach((client) => {
      if (client.readyState === 1) client.send(candleMsg);
    });
  });

  // Watch for new transactions
  const txCollection = (await MongoClient.connect(MONGO_URI))
    .db(DB_NAME)
    .collection(TX_COLLECTION);
  const txChangeStream = txCollection.watch([
    { $match: { operationType: "insert" } },
  ]);
  txChangeStream.on("change", async (change) => {
    const doc = change.fullDocument;
    const poolId = doc.poolId;
    if (!poolId) return;
    const msg = JSON.stringify({
      type: "transaction_update",
      data: {
        poolId,
        totalSwaps: doc.totalSwaps,
        timestamp: doc.timestamp,
        dexId: doc.dexId || "Bluefin",
      },
    });
    wss.clients.forEach((client) => {
      if (client.readyState === 1) client.send(msg);
    });
  });
}

server.listen(PORT, () => {

  watchSnapshots();
});
