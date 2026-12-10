import { MongoClient } from "mongodb";
import "dotenv/config";

if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is required");
}

if (!process.env.DB_NAME) {
    throw new Error("DB_NAME environment variable is required");
}

const client = new MongoClient(process.env.MONGODB_URI);
let dbInstance = null;

async function connectDB() {
    if (dbInstance) {
        return dbInstance;
    }

    await client.connect();
    dbInstance = client.db(process.env.DB_NAME);
    return dbInstance;
}

export { connectDB, client };
