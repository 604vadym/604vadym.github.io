function assertUserBody(user) {
    const { name, age } = user ?? {};
    return (
        typeof name === "string" &&
        name.trim().length > 0 &&
        Number.isFinite(age) &&
        Number.isInteger(age)
    );
}

function isValidUser(user) {
    return user.name.length <= 100 && user.age >= 0 && user.age <= 120;
}

function normalizeUserData(user) {
    user.name = user.name.trim();
}

function validateUserData(req, res, next) {
    const isBodyArray = Array.isArray(req.body);

    const isValidBody = isBodyArray
        ? req.body.length > 0 && req.body.every((user) => assertUserBody(user))
        : assertUserBody(req.body);

    if (!isValidBody) {
        const error = new Error("Invalid request");
        error.status = 400;
        return next(error);
    }

    const isValidData = isBodyArray
        ? req.body.every((user) => isValidUser(user))
        : isValidUser(req.body);

    if (!isValidData) {
        const error = new Error(
            "Invalid request: name must not exceed 100 characters and age must be between 0 and 120",
        );
        error.status = 400;
        return next(error);
    }

    if (isBodyArray) {
        req.body.forEach(normalizeUserData);
    } else {
        normalizeUserData(req.body);
    }

    console.log("User data validation passed");

    next();
}

function assertUserBodyPatch(user) {
    const { name, age } = user ?? {};

    if (name === undefined && age === undefined) return false;

    if (name !== undefined && typeof name !== "string") return false;
    if (age !== undefined && (!Number.isFinite(age) || !Number.isInteger(age)))
        return false;

    if (typeof name === "string") return name.trim().length > 0;

    return true;
}

function isValidUserPatch(user) {
    const { name, age } = user ?? {};

    if (typeof name === "string" && name.length > 100) return false;
    if (age !== undefined && (age < 0 || age > 120)) return false;

    return true;
}

function normalizeUserDataPatch(user) {
    if (typeof user.name === "string") {
        user.name = user.name.trim();
    }
}

function validateUserDataPatch(req, res, next) {
    const isBodyArray = Array.isArray(req.body);

    const isValidBody = isBodyArray
        ? req.body.length > 0 &&
          req.body.every((user) => assertUserBodyPatch(user))
        : assertUserBodyPatch(req.body);

    if (!isValidBody) {
        const error = new Error("Invalid request");
        error.status = 400;
        return next(error);
    }

    const isValidData = isBodyArray
        ? req.body.every((user) => isValidUserPatch(user))
        : isValidUserPatch(req.body);

    if (!isValidData) {
        const error = new Error(
            "Invalid request: name must not exceed 100 characters and age must be between 0 and 120",
        );
        error.status = 400;
        return next(error);
    }

    if (isBodyArray) {
        req.body.forEach(normalizeUserDataPatch);
    } else {
        normalizeUserDataPatch(req.body);
    }

    console.log("User data validation passed");

    next();
}

function assertArticleBody(article) {
    const { title, author } = article ?? {};
    return (
        typeof title === "string" &&
        title.trim().length > 0 &&
        typeof author === "string" &&
        author.trim().length > 0
    );
}

function isValidArticle(article) {
    return article.title.length <= 200 && article.author.length <= 100;
}

function normalizeArticleData(article) {
    article.title = article.title.trim();
    article.author = article.author.trim();
}

function validateArticleData(req, res, next) {
    const isBodyArray = Array.isArray(req.body);

    const isValidBody = isBodyArray
        ? req.body.length > 0 &&
          req.body.every((article) => assertArticleBody(article))
        : assertArticleBody(req.body);

    if (!isValidBody) {
        const error = new Error("Invalid request");
        error.status = 400;
        return next(error);
    }

    const isValidData = isBodyArray
        ? req.body.every((article) => isValidArticle(article))
        : isValidArticle(req.body);

    if (!isValidData) {
        const error = new Error(
            "Invalid request: title must not exceed 200 characters and author must not exceed 100 characters",
        );
        error.status = 400;
        return next(error);
    }

    if (isBodyArray) {
        req.body.forEach(normalizeArticleData);
    } else {
        normalizeArticleData(req.body);
    }

    console.log("Article data validation passed");

    next();
}

function assertArticleBodyPatch(article) {
    const { title, author } = article ?? {};

    if (title !== undefined && typeof title !== "string") return false;
    if (author !== undefined && typeof author !== "string") return false;

    return (
        (title === undefined || title.trim().length > 0) &&
        (author === undefined || author.trim().length > 0) &&
        (title !== undefined || author !== undefined)
    );
}

function isValidArticlePatch(article) {
    const { title, author } = article ?? {};

    if (typeof title === "string" && title.length > 200) return false;
    if (typeof author === "string" && author.length > 100) return false;

    return true;
}

function normalizeArticleDataPatch(article) {
    if (typeof article.title === "string") {
        article.title = article.title.trim();
    }

    if (typeof article.author === "string") {
        article.author = article.author.trim();
    }
}

function validateArticleDataPatch(req, res, next) {
    const isBodyArray = Array.isArray(req.body);

    const isValidBody = isBodyArray
        ? req.body.length > 0 &&
          req.body.every((article) => assertArticleBodyPatch(article))
        : assertArticleBodyPatch(req.body);

    if (!isValidBody) {
        const error = new Error("Invalid request");
        error.status = 400;
        return next(error);
    }

    const isValidData = isBodyArray
        ? req.body.every((article) => isValidArticlePatch(article))
        : isValidArticlePatch(req.body);

    if (!isValidData) {
        const error = new Error(
            "Invalid request: title must not exceed 200 characters and author must not exceed 100 characters",
        );
        error.status = 400;
        return next(error);
    }

    if (isBodyArray) {
        req.body.forEach(normalizeArticleDataPatch);
    } else {
        normalizeArticleDataPatch(req.body);
    }

    console.log("Article data validation passed");

    next();
}

export {
    validateUserData,
    validateArticleData,
    validateUserDataPatch,
    validateArticleDataPatch,
};
