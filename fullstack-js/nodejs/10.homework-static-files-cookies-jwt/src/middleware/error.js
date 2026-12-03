function notFoundHandler(req, res, next) {
    const error = new Error("Сторінку не знайдено");
    error.status = 404;
    next(error);
}

function errorHandler(err, req, res, next) {
    const statusCode = err.status || 500;
    const message = err.message || "Внутрішня помилка сервера";
    const currentTheme = req.cookies?.theme || "light";
    const isAuth = Boolean(req.cookies?.token);

    console.error(
        `[Error ${statusCode}]: ${message} ${new Date().toISOString()}`,
    );

    if (statusCode >= 500) {
        console.error(err.stack);
    }

    res.status(statusCode).send(`
        <!DOCTYPE html>
        <html lang="uk">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Помилка ${statusCode} - Express Сервер</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card">
                    <div class="card-header">
                        <h1>⚠️ Помилка ${statusCode}</h1>
                    </div>
                    <div class="card-body">
                        <div class="empty-state">
                            <h3>${message}</h3>
                            <p>Спробуйте повернутися на головну сторінку або перейти до іншого розділу.</p>
                        </div>
                        <div class="navigation">
                            <a href="/" class="nav-link">🏠 На головну</a>
                            <a href="/articles" class="nav-link">📚 Всі статті</a>
                            <a href="/users" class="nav-link">👥 Користувачі</a>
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

export { notFoundHandler, errorHandler };
