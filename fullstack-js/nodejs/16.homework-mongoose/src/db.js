import mongoose from "mongoose";

if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is required");
}

if (!process.env.DB_NAME) {
    throw new Error("DB_NAME environment variable is required");
}

async function connectDB() {
    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: process.env.DB_NAME,
    });
}

async function disconnectDB() {
    await mongoose.connection.close();
}

export { connectDB, disconnectDB };
