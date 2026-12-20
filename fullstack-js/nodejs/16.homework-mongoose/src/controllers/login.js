import passport from "passport";
import { MAX_EMAIL_LENGTH, MAX_PASSWORD_LENGTH } from "../core/constants.js";
import {
    isValidEmail,
    isValidLoginPassword,
} from "../security/credentials-validation.js";
import { getTheme, isAuthenticated } from "../utils/helpers.js";

function postLoginHandler(req, res, next) {
    const currentTheme = getTheme(req);
    const { email, password } = req.body ?? {};
    const normalizedEmail =
        typeof email === "string" ? email.trim().toLowerCase() : email;

    if (!isValidEmail(normalizedEmail)) {
        const error = new Error(
            `Email must be a valid address no longer than ${MAX_EMAIL_LENGTH} characters`,
        );
        error.status = 400;
        return next(error);
    }

    if (!isValidLoginPassword(password)) {
        const error = new Error(
            `Password must be a non-empty string no longer than ${MAX_PASSWORD_LENGTH} characters`,
        );
        error.status = 400;
        return next(error);
    }

    passport.authenticate("local", (err, user, info) => {
        if (err) {
            return next(err);
        }

        if (!user) {
            const error = new Error(
                info?.message || "Invalid login credentials",
            );
            error.status = 401;
            return next(error);
        }

        req.logIn(user, (loginErr) => {
            if (loginErr) {
                return next(loginErr);
            }

            return res.status(200).send(`
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Login Successful - Express Server</title>
                    <link rel="icon" href="/favicon.ico">
                    <link rel="stylesheet" href="/css/styles.css">
                </head>
                <body class="${currentTheme}">
                    <div class="container">
                        <div class="card">
                            <div class="card-header">
                                <h1>✅ You have successfully logged in</h1>
                            </div>
                            <div class="card-body">
                                <p style="text-align: center; margin-bottom: 20px;">
                                    Login successful. You can now access the protected sections:
                                </p>
                                <div style="text-align: center; margin: 25px 0;">
                                    <a href="/protected" class="nav-link" style="font-size: 1.15em; padding: 14px 32px;">🔒 Go to Protected Area</a>
                                </div>
                                <div class="navigation">
                                    <a href="/articles" class="nav-link">📚 All Articles</a>
                                    <a href="/users" class="nav-link">👥 Users</a>
                                    <a href="/theme" class="nav-link">🎨 Change Theme</a>
                                    <a href="/logout" class="nav-link">🚪 Logout</a>
                                    <a href="/" class="nav-link">🏠 Home</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `);
        });
    })(req, res, next);
}

function getLoginHandler(req, res) {
    const currentTheme = getTheme(req);
    const isAuth = isAuthenticated(req);

    res.status(200).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Login - Express Server</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card" style="max-width: 500px; margin: 40px auto;">
                    <div class="card-header">
                        <h1>🔑 Login</h1>
                    </div>
                    <div class="card-body">
                        <form action="/login" method="POST">
                            <div style="margin-bottom: 15px;">
                                <label class="detail-label" for="email">Email (max. ${MAX_EMAIL_LENGTH} characters):</label>
                                <input 
                                    type="email"
                                    id="email"
                                    name="email"
                                    maxlength="${MAX_EMAIL_LENGTH}"
                                    required
                                    style="width: 100%; padding: 10px; border-radius: 8px; border: 2px solid #e2d4bc; font-family: inherit; font-size: 1em;"
                                >
                            </div>
                            <div style="margin-bottom: 20px;">
                                <label class="detail-label" for="password">Password (max. ${MAX_PASSWORD_LENGTH} characters):</label>
                                <input 
                                    type="password"
                                    id="password"
                                    name="password"
                                    maxlength="${MAX_PASSWORD_LENGTH}"
                                    required
                                    style="width: 100%; padding: 10px; border-radius: 8px; border: 2px solid #e2d4bc; font-family: inherit; font-size: 1em;"
                                >
                            </div>
                            <div style="text-align: center;">
                                <button type="submit" class="nav-link" style="border: none; cursor: pointer; font-family: inherit; font-size: 1em;">
                                    Log In
                                </button>
                            </div>
                        </form>

                        <div class="navigation" style="margin-top: 25px; margin-bottom: 0;">
                            ${
                                isAuth
                                    ? `
                                        <a href="/protected" class="nav-link">🔒 Protected Route</a>
                                        <a href="/logout" class="nav-link">🚪 Logout</a>
                                      `
                                    : `
                                        <a href="/register" class="nav-link">📝 Register</a>
                                      `
                            }
                            <a href="/theme" class="nav-link">🎨 Change Theme</a>
                            <a href="/" class="nav-link">🏠 Home</a>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
}

export { postLoginHandler, getLoginHandler };
