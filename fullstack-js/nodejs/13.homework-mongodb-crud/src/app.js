import express from "express";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import path from "path";
import cookieParser from "cookie-parser";
import ejs from "ejs";
import router from "./routes/index.js";
import {
    notFoundHandler,
    errorHandlerAPI,
    errorHandler,
} from "./middleware/error.js";
import { logRequests } from "./middleware/log.js";
import { locals } from "./middleware/locals.js";
import credentials from "./model/credentials.js";
import { connectDB } from "./db.js";
import { client } from "./db.js";
import { verifyPassword } from "./utils/password.js";

const PORT = 3000;
const sessionOptions = {
    // Hardcoded secret is used intentionally for demonstration purposes in this educational project.
    secret: "888888880123456789987654321001234567899876543210012345678998765432100123456789987654321088888888",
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

passport.use(
    new LocalStrategy(
        { usernameField: "email" },
        async (email, password, done) => {
            try {
                const normalizedEmail = email.trim().toLowerCase();
                const user = await credentials.getOneByProperty(
                    "email",
                    normalizedEmail,
                );

                if (
                    !user ||
                    !(await verifyPassword(
                        password,
                        user.salt,
                        user.passwordHash,
                    ))
                ) {
                    return done(null, false, {
                        message: "Invalid login credentials",
                    });
                }

                done(null, { id: user._id, email: user.email });
            } catch (err) {
                done(err);
            }
        },
    ),
);

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await credentials.getOneById(id);

        if (user) {
            done(null, { id: user._id, email: user.email });
        } else {
            done(null, false);
        }
    } catch (err) {
        done(err);
    }
});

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
