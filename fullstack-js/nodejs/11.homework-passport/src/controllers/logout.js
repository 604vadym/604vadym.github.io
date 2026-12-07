import { getTheme, isAuthenticated } from "../utils/helpers.js";

function getLogoutHandler(req, res, next) {
    const currentTheme = getTheme(req);

    req.logout((err) => {
        if (err) {
            return next(err);
        }

        const isAuth = isAuthenticated(req);

        res.status(200).send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Logout Successful - Express Server</title>
                <link rel="icon" href="/favicon.ico">
                <link rel="stylesheet" href="/css/styles.css">
            </head>
            <body class="${currentTheme}">
                <div class="container">
                    <div class="card">
                        <div class="card-header">
                            <h1>👋 You have successfully logged out</h1>
                        </div>
                        <div class="card-body">
                            <p style="text-align: center; margin-bottom: 20px;">
                                Your session has ended. You can log back in anytime:
                            </p>
                            <div style="text-align: center; margin: 25px 0;">
                                <a href="/login" class="nav-link" style="font-size: 1.15em; padding: 14px 32px;">🔑 Log In Again</a>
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
                                            <a href="/register" class="nav-link">📝 Register</a>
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
    });
}

export { getLogoutHandler };
