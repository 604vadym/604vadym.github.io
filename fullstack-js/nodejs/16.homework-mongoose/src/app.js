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
import { locals } from "./middleware/locals.js";
import { logRequests } from "./middleware/log.js";
import {
    verifyCredentials,
    serializeUser,
    deserializeUser,
} from "./security/passport.js";

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET environment variable is required");
}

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

export default app;
