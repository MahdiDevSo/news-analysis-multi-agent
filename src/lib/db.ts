import { MongoClient, type Db } from "mongodb";

let mongoClient: MongoClient | undefined;
let db: Db | undefined;
let connectionPromise: Promise<Db> | undefined;

export async function connectMongoDB(): Promise<Db> {
  if (db) {
    return db;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB || "news-analysis-multi-agent";

  if (!uri) {
    throw new Error("MONGODB_URI is missing");
  }

  const client = new MongoClient(uri);
  mongoClient = client;

  connectionPromise = (async () => {
    try {
      await client.connect();

      db = client.db(dbName);

      console.log("Connected to MongoDB");

      return db;
    } catch (error) {
      connectionPromise = undefined;
      mongoClient = undefined;

      await client.close().catch(() => undefined);

      console.error("MongoDB connection failed:", error);

      throw error;
    }
  })();

  return connectionPromise;
}

export async function getDB(): Promise<Db> {
  return db ?? connectMongoDB();
}

export async function closeMongoDB() {
  if (mongoClient) {
    await mongoClient.close();

    mongoClient = undefined;
    db = undefined;
    connectionPromise = undefined;
  }
}
