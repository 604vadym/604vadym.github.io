import { getTheme, isAuthenticated } from "../utils/helpers.js";
import { hashPassword } from "../security/password.js";
import {
    MAX_EMAIL_LENGTH,
    MIN_PASSWORD_LENGTH,
    MAX_PASSWORD_LENGTH,
} from "../core/constants.js";
import {
    isValidEmail,
    isValidPassword,
} from "../security/credentials-validation.js";
import credentials from "../model/credentials.js";
import { DuplicateKeyError } from "../model/storage.js";

async function postRegisterHandler(req, res, next) {
    const currentTheme = getTheme(req);
    const isAuth = isAuthenticated(req);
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

    if (!isValidPassword(password)) {
        const error = new Error(
            `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters long`,
        );
        error.status = 400;
        return next(error);
    }

    const { salt, hash } = await hashPassword(password);

    try {
        await credentials.insertOne({
            email: normalizedEmail,
            salt,
            passwordHash: hash,
        });
    } catch (err) {
        if (err instanceof DuplicateKeyError) {
            const error = new Error("User with this email already exists");
            error.status = 409;
            return next(error);
        }
        return next(err);
    }

    res.status(201).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Registration Successful - Express Server</title>
        <link rel="icon" href="/favicon.ico">
        <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body class="${currentTheme}">
        <div class="container">
            <div class="card">
                <div class="card-header">
                    <h1>🎉 Registration Successful</h1>
                </div>
                <div class="card-body">
                    <p style="text-align: center; margin-bottom: 20px;">
                        Your account has been created. You can now log in using your credentials:
                    </p>
                    <div style="text-align: center; margin: 25px 0;">
                        <a href="/login" class="nav-link" style="font-size: 1.15em; padding: 14px 32px;">🔑 Go to Login</a>
                    </div>
                    <div class="navigation">
                        <a href="/articles" class="nav-link">📚 All Articles</a>
                        <a href="/users" class="nav-link">👥 Users</a>
                        <a href="/theme" class="nav-link">🎨 Change Theme</a>
                        ${
                            isAuth
                                ? `
                                    <a href="/protected" class="nav-link">🔒 Protected Route</a>
                                    <a href="/logout" class="nav-link">🚪 Logout</a>
                                  `
                                : `
                                    <a href="/login" class="nav-link">🔑 Login</a>
                                  `
                        }
                        <a href="/" class="nav-link">🏠 Home</a>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
`);
}

function getRegisterHandler(req, res) {
    const currentTheme = getTheme(req);
    const isAuth = isAuthenticated(req);

    res.status(200).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Register - Express Server</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card" style="max-width: 500px; margin: 40px auto;">
                    <div class="card-header">
                        <h1>📝 Register</h1>
                    </div>
                    <div class="card-body">
                        <form action="/register" method="POST">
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
                                <label class="detail-label" for="password">Password (min. ${MIN_PASSWORD_LENGTH} characters, max ${MAX_PASSWORD_LENGTH} characters):</label>
                                <input 
                                    type="password"
                                    id="password"
                                    name="password"
                                    minlength="${MIN_PASSWORD_LENGTH}"
                                    maxlength="${MAX_PASSWORD_LENGTH}"
                                    required
                                    style="width: 100%; padding: 10px; border-radius: 8px; border: 2px solid #e2d4bc; font-family: inherit; font-size: 1em;"
                                >
                            </div>
                            <div style="text-align: center;">
                                <button type="submit" class="nav-link" style="border: none; cursor: pointer; font-family: inherit; font-size: 1em;">
                                    Create Account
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
                                        <a href="/login" class="nav-link">🔑 Login</a>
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

export { postRegisterHandler, getRegisterHandler };
