import { getTheme, isAuthenticated } from "../utils/helpers.js";
import { hashPassword } from "../security/password.js";
import credentials from "../model/credentials.js";

async function postRegisterHandler(req, res, next) {
    const currentTheme = getTheme(req);
    const isAuth = isAuthenticated(req);
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    // Email and password validation is intentionally minimal and purely formal.
    // Credentials are used only for demonstration purposes, not for real authentication.
    if (!normalizedEmail || !password) {
        const error = new Error(
            "Invalid request: email and password are required",
        );
        error.status = 400;
        return next(error);
    }

    if (password.length < 7) {
        const error = new Error(
            "Invalid request: password must be at least 7 characters long",
        );
        error.status = 400;
        return next(error);
    }

    const existingUser = await credentials.getOneByProperty(
        "email",
        normalizedEmail,
    );

    if (existingUser) {
        const error = new Error("User with this email already exists");
        error.status = 409;
        return next(error);
    }

    const { salt, hash } = await hashPassword(password);

    await credentials.postOne({
        email: normalizedEmail,
        salt,
        passwordHash: hash,
    });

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
                                <label class="detail-label" for="email">Email:</label>
                                <input 
                                    type="email" 
                                    id="email" 
                                    name="email" 
                                    required 
                                    style="width: 100%; padding: 10px; border-radius: 8px; border: 2px solid #e2d4bc; font-family: inherit; font-size: 1em;"
                                >
                            </div>
                            <div style="margin-bottom: 20px;">
                                <label class="detail-label" for="password">Password (min. 7 characters):</label>
                                <input 
                                    type="password" 
                                    id="password" 
                                    name="password" 
                                    minlength="7" 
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
