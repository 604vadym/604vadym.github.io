import jwt from "jsonwebtoken";
import { getTheme } from "../utils/helpers.js";

// Login functionality is provided for demonstration purposes,
// allowing manual testing of the protected route.
// Logout functionality is intentionally omitted in this educational project.
function postLoginHandler(req, res, next) {
    const currentTheme = getTheme(req);
    const { username, password } = req.body;

    // Username and password validation is intentionally minimal and purely formal.
    // Credentials are used only for demonstration purposes, not for real authentication.
    if (!username || !password) {
        const error = new Error(
            "Invalid request: username and password are required",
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

    // Hardcoded JWT secret is used intentionally for demonstration purposes in this educational project.
    const token = jwt.sign(
        { username },
        "888888880123456789987654321001234567899876543210012345678998765432100123456789987654321088888888",
        {
            algorithm: "HS512",
            expiresIn: "30d",
        },
    );

    res.cookie("token", token, {
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).send(`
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
                        <a href="/" class="nav-link">🏠 Home</a>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
`);
}

// The login page remains directly accessible for demonstration
// and manual testing purposes, regardless of the current authentication state.
function getLoginHandler(req, res) {
    const currentTheme = getTheme(req);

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
                                <label class="detail-label" for="username">Username:</label>
                                <input 
                                    type="text" 
                                    id="username" 
                                    name="username" 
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
                                    Log In
                                </button>
                            </div>
                        </form>

                        <div class="navigation" style="margin-top: 25px; margin-bottom: 0;">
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
