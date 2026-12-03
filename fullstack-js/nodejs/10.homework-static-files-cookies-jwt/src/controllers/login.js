import jwt from "jsonwebtoken";

function postLoginHandler(req, res, next) {
    const currentTheme = req.cookies?.theme || "light";
    const { username, password } = req.body;

    if (!username || !password) {
        const error = new Error(
            "Некоректний запит: необхідно вказати ім'я користувача та пароль",
        );
        error.status = 400;
        return next(error);
    }

    if (password.length < 7) {
        const error = new Error(
            "Некоректний запит: мінімальна довжина пароля — 7 символів",
        );
        error.status = 400;
        return next(error);
    }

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
    <html lang="uk">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Вхід виконано - Express Сервер</title>
        <link rel="icon" href="/favicon.ico">
        <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body class="${currentTheme}">
        <div class="container">
            <div class="card">
                <div class="card-header">
                    <h1>✅ Ви успішно увійшли</h1>
                </div>
                <div class="card-body">
                    <p style="text-align: center; margin-bottom: 20px;">
                        Авторизація пройшла успішно. Тепер ви можете перейти до захищених розділів:
                    </p>
                    <div style="text-align: center; margin: 25px 0;">
                        <a href="/protected" class="nav-link" style="font-size: 1.15em; padding: 14px 32px;">🔒 Перейти до захищеного розділу</a>
                    </div>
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

function getLoginHandler(req, res) {
    const currentTheme = req.cookies?.theme || "light";

    res.status(200).send(`
        <!DOCTYPE html>
        <html lang="uk">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Вхід - Express Сервер</title>
            <link rel="icon" href="/favicon.ico">
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body class="${currentTheme}">
            <div class="container">
                <div class="card" style="max-width: 500px; margin: 40px auto;">
                    <div class="card-header">
                        <h1>🔑 Вхід у систему</h1>
                    </div>
                    <div class="card-body">
                        <form action="/login" method="POST">
                            <div style="margin-bottom: 15px;">
                                <label class="detail-label" for="username">Ім'я користувача:</label>
                                <input 
                                    type="text" 
                                    id="username" 
                                    name="username" 
                                    required 
                                    style="width: 100%; padding: 10px; border-radius: 8px; border: 2px solid #e2d4bc; font-family: inherit; font-size: 1em;"
                                >
                            </div>
                            <div style="margin-bottom: 20px;">
                                <label class="detail-label" for="password">Пароль (мін. 7 символів):</label>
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
                                    Увійти
                                </button>
                            </div>
                        </form>

                        <div class="navigation" style="margin-top: 25px; margin-bottom: 0;">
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

export { postLoginHandler, getLoginHandler };
