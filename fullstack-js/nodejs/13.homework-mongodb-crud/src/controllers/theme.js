import { getTheme, isAuthenticated } from "../utils/helpers.js";

function getThemeHandler(req, res) {
    const currentTheme = getTheme(req);
    const isAuth = isAuthenticated(req);

    res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Theme Settings</title>
        <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body class="${currentTheme}" style="padding: 20px;">
        <h1>Current Theme: ${currentTheme}</h1>
        <p>Choose your preferred theme:</p>
        <ul style="margin: 20px 0 20px 20px;">
            <li><a href="/theme/dark">Enable Dark Theme</a></li>
            <li><a href="/theme/light">Enable Light Theme</a></li>
        </ul>

        <div class="navigation">
            <a href="/articles" class="nav-link">📚 All Articles</a>
            <a href="/users" class="nav-link">👥 View Users</a>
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
    </body>
    </html>
`);
}

function getThemeDarkHandler(req, res) {
    res.cookie("theme", "dark", {
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.redirect("/theme");
}

function getThemeLightHandler(req, res) {
    res.cookie("theme", "light", {
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.redirect("/theme");
}

export { getThemeHandler, getThemeDarkHandler, getThemeLightHandler };
