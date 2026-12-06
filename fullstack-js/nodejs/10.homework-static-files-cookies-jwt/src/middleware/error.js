import { getTheme } from "../utils/helpers.js";

function notFoundHandler(req, res, next) {
    const error = new Error("Page not found");
    error.status = 404;
    next(error);
}

function errorHandler(err, req, res, next) {
    const currentTheme = getTheme(req);
    const statusCode = err.status || 500;
    const message = err.message || "Internal Server Error";

    console.error(
        `[Error ${statusCode}]: ${message} ${new Date().toISOString()}`,
    );

    if (statusCode >= 500) {
        console.error(err.stack);
    }

    res.status(statusCode).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Error ${statusCode} - Express Server</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card">
                    <div class="card-header">
                        <h1>⚠️ Error ${statusCode}</h1>
                    </div>
                    <div class="card-body">
                        <div class="empty-state">
                            <h3>${message}</h3>
                            <p>Try returning to the home page or navigating to another section.</p>
                        </div>
                        <div class="navigation">
                            <a href="/" class="nav-link">🏠 Home</a>
                            <a href="/articles" class="nav-link">📚 All Articles</a>
                            <a href="/users" class="nav-link">👥 Users</a>
                            <a href="/protected" class="nav-link">🔒 Protected Area</a>
                            <a href="/login" class="nav-link">🔑 Login</a>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
}

export { notFoundHandler, errorHandler };
