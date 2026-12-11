import express from "express";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import path from "path";
import cookieParser from "cookie-parser";
import "dotenv/config";
import ejs from "ejs";
import router from "./routes/index.js";
import {
    notFoundHandler,
    errorHandlerAPI,
    errorHandler,
} from "./middleware/error.js";
import { logRequests } from "./middleware/log.js";
import { locals } from "./middleware/locals.js";
import { connectDB } from "./db.js";
import { client } from "./db.js";
import {
    verifyCredentials,
    serializeUser,
    deserializeUser,
} from "./security/passport.js";

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET environment variable is required");
}

const PORT = 3000;

const sessionOptions = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 30 * 24 * 60 * 60 * 1000,
    },
};

const app = express();

app.set("views", path.join(import.meta.dirname, "views"));
app.set("view engine", "pug");
app.engine("ejs", ejs.renderFile);

app.use(express.static(path.join(import.meta.dirname, "public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session(sessionOptions));
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy({ usernameField: "email" }, verifyCredentials));
passport.serializeUser(serializeUser);
passport.deserializeUser(deserializeUser);

app.use(locals);
app.use(logRequests);
app.use(router);
app.use(notFoundHandler);
app.use(errorHandlerAPI);
app.use(errorHandler);

connectDB()
    .then(() => {
        console.log("Connected to Database");
        const server = app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

        const gracefulShutdown = async (signal) => {
            console.log(`Received ${signal}. Closing server...`);
            server.close(async () => {
                console.log("HTTP server closed");
                await client.close();
                console.log("MongoDB connection closed");
                process.exit(0);
            });
        };

        process.on("SIGINT", () => gracefulShutdown("SIGINT"));
        process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    })
    .catch((err) => {
        console.error("Failed to start server due to DB error:", err);
        process.exit(1);
    });
