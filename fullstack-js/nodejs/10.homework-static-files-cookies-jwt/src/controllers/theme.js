function getThemeHandler(req, res) {
    const currentTheme = req.cookies?.theme || "light";
    const isAuth = Boolean(req.cookies?.token);

    res.status(200).send(`
    <!DOCTYPE html>
    <html lang="uk">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Налаштування теми</title>
        <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body class="${currentTheme}" style="padding: 20px;">
        <h1>Поточна тема: ${currentTheme}</h1>
        <p>Оберіть бажану тему оформлення:</p>
        <ul style="margin: 20px 0 20px 20px;">
            <li><a href="/theme/dark">Увімкнути темну тему</a></li>
            <li><a href="/theme/light">Увімкнути світлу тему</a></li>
        </ul>

        <div class="navigation">
            <a href="/articles" class="nav-link">📚 Всі статті</a>
            <a href="/users" class="nav-link">👥 Переглянути користувачів</a>
            ${
                isAuth
                    ? `<a href="/protected" class="nav-link">🔒 Захищений розділ</a>`
                    : `<a href="/login" class="nav-link">🔑 Увійти</a>`
            }
            <a href="/" class="nav-link">🏠 На головну</a>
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
