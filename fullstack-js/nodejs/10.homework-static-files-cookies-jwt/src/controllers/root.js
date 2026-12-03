function getRootHandler(req, res) {
    const currentTheme = req.cookies?.theme || "light";
    const isAuth = Boolean(req.cookies?.token);

    res.status(200).send(`
        <!DOCTYPE html>
        <html lang="uk">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Головна сторінка - Express Сервер</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card">
                    <div class="card-header">
                        <h1>🏠 Головна сторінка</h1>
                    </div>
                    <div class="card-body">
                        <p style="text-align: center; margin-bottom: 20px;">
                            Вітаємо на сервері Express! Оберіть потрібний розділ:
                        </p>
                        <div class="navigation">
                            <a href="/articles" class="nav-link">📚 Всі статті</a>
                            <a href="/users" class="nav-link">👥 Переглянути користувачів</a>
                            <a href="/theme" class="nav-link">🎨 Змінити тему</a>
                            ${
                                isAuth
                                    ? `<a href="/protected" class="nav-link">🔒 Захищений розділ</a>`
                                    : `<a href="/login" class="nav-link">🔑 Увійти</a>`
                            }
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `);
}

export { getRootHandler };
