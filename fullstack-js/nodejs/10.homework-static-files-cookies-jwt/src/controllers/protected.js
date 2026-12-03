function getProtectedHandler(req, res) {
    const currentTheme = req.cookies?.theme || "light";
    const username = req.username || "Користувач";

    res.status(200).send(`
        <!DOCTYPE html>
        <html lang="uk">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Захищений маршрут - Express Сервер</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card">
                    <div class="card-header">
                        <h1>🔒 Захищений маршрут</h1>
                    </div>
                    <div class="card-body">
                        <h2 style="text-align: center;">👋 Вітаємо, ${username}!</h2>
                        <p style="text-align: center; margin-bottom: 20px;">
                            Ви зайшли на захищений маршрут. Доступ підтверджено за допомогою JWT!
                        </p>
                        <div class="navigation">
                            <a href="/articles" class="nav-link">📚 Всі статті</a>
                            <a href="/users" class="nav-link">👥 Користувачі</a>
                            <a href="/theme" class="nav-link">🎨 Змінити тему</a>
                            <a href="/" class="nav-link">🏠 На головну</a>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
}

export { getProtectedHandler };
