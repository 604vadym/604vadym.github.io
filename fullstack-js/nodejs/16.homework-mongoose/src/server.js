import "dotenv/config";
import { connectDB, disconnectDB } from "./db.js";

const PORT = 3000;

try {
    await connectDB();
    console.log("Connected to Database");

    const { default: app } = await import("./app.js");

    const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });

    const gracefulShutdown = async (signal) => {
        console.log(`Received ${signal}. Closing server...`);
        server.close(async () => {
            console.log("HTTP server closed");
            await disconnectDB();
            console.log("MongoDB connection closed");
            process.exit(0);
        });
    };

    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
} catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
}
