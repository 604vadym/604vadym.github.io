function validateUserData(req, res, next) {
    const { name } = req.body ?? {};
    const isValid = typeof name === "string" && name.trim().length > 0;

    if (!isValid) {
        const error = new Error("Некоректний запит");
        error.status = 400;
        return next(error);
    }

    if (name.length > 100) {
        const error = new Error(
            "Некоректний запит: максимальна довжина імені - 100 символів",
        );
        error.status = 400;
        return next(error);
    }

    req.body.name = name.trim();
    console.log("User data validation passed");

    next();
}

function validateArticleData(req, res, next) {
    const { title } = req.body ?? {};
    const isValid = typeof title === "string" && title.trim().length > 0;

    if (!isValid) {
        const error = new Error("Некоректний запит");
        error.status = 400;
        return next(error);
    }

    if (title.length > 200) {
        const error = new Error(
            "Некоректний запит: максимальна довжина заголовка - 200 символів",
        );
        error.status = 400;
        return next(error);
    }

    req.body.title = title.trim();
    console.log("Article data validation passed");

    next();
}

export { validateUserData, validateArticleData };
