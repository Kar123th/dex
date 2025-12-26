import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI not set in .env");

const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

let client;
let clientPromise;

if (process.env.NODE_ENV === "development") {
  // In development mode, preserve connection across HMR reloads
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production, no global variable
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// --- Helpers ---
export async function getDb() {
  const connection = await clientPromise;
  return connection.db(process.env.GRAPH_COLLECTION || "graphqlDB");
}

export async function getCollection(name) {
  const db = await getDb();
  return db.collection(name);
}

export async function getCoinsCollection() {
  return getCollection("coins");
}

export async function getMarketDataCollection() {
  return getCollection("coinMarketData");
}

export async function getOhlcvCollection() {
  return getCollection("ohlcv");
}

// Export clientPromise (for Next.js or other uses)
export default clientPromise;
