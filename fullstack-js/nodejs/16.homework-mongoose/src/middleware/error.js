import { getTheme, isAuthenticated, escapeHTML } from "../utils/helpers.js";
import { InvalidIdError, ValidationError } from "../model/storage.js";

function getStatusCode(error) {
    return error instanceof InvalidIdError || error instanceof ValidationError
        ? 400
        : error.status || 500;
}

function getErrorMessage(error, statusCode) {
    return error instanceof InvalidIdError || error instanceof ValidationError
        ? "Bad Request"
        : statusCode >= 500
          ? "Internal Server Error"
          : error.message || "Request Error";
}

function printError(statusCode, message, err) {
    console.error(
        `[Error ${statusCode}]: ${message} ${new Date().toISOString()}`,
    );

    if (statusCode >= 500 && err) {
        console.error(err.stack);
    }
}

function notFoundHandler(req, res, next) {
    const error = new Error("Page not found");
    error.status = 404;
    next(error);
}

function errorHandlerAPI(err, req, res, next) {
    if (req.originalUrl.startsWith("/api/")) {
        const statusCode = getStatusCode(err);
        const message = getErrorMessage(err, statusCode);

        printError(statusCode, message, err);

        if (res.destroyed) {
            return;
        }

        if (res.headersSent) {
            return next(err);
        }

        return res.status(statusCode).json({ error: message });
    }

    next(err);
}

function errorHandler(err, req, res, next) {
    const currentTheme = getTheme(req);
    const isAuth = isAuthenticated(req);
    const statusCode = getStatusCode(err);
    const message = getErrorMessage(err, statusCode);

    printError(statusCode, message, err);

    if (res.destroyed) {
        return;
    }

    if (res.headersSent) {
        return next(err);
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
                            <h3>${escapeHTML(message)}</h3>
                            <p>Try returning to the home page or navigating to another section.</p>
                        </div>
                        <div class="navigation">
                            <a href="/" class="nav-link">🏠 Home</a>
                            <a href="/articles" class="nav-link">📚 All Articles</a>
                            <a href="/users" class="nav-link">👥 Users</a>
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
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
}

export { notFoundHandler, errorHandlerAPI, errorHandler };
