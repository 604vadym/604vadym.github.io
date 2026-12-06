import { escapeHTML, getTheme } from "../utils/helpers.js";

function getProtectedHandler(req, res) {
    const currentTheme = getTheme(req);
    const username = escapeHTML(req.username || "User");

    res.status(200).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Protected Route - Express Server</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card">
                    <div class="card-header">
                        <h1>🔒 Protected Route</h1>
                    </div>
                    <div class="card-body">
                        <h2 style="text-align: center;">👋 Welcome, ${username}!</h2>
                        <p style="text-align: center; margin-bottom: 20px;">
                            You have accessed a protected route. Access verified using JWT!
                        </p>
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

export { getProtectedHandler };
