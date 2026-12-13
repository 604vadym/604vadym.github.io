const MAX_USER_NAME_LENGTH = 100;
const MIN_USER_AGE = 0;
const MAX_USER_AGE = 120;

const MAX_ARTICLE_TITLE_LENGTH = 200;
const MAX_ARTICLE_AUTHOR_LENGTH = 100;

function assertUserBody(user) {
    if (!user || typeof user !== "object" || Array.isArray(user)) {
        return false;
    }

    const allowedKeys = ["name", "age"];
    if (Object.keys(user).some((key) => !allowedKeys.includes(key))) {
        return false;
    }

    const { name, age } = user;

    if (name === undefined || age === undefined) return false;

    if (typeof name !== "string") return false;
    if (!Number.isFinite(age) || !Number.isInteger(age)) return false;

    if (name.trim().length === 0) return false;

    return true;
}

function isValidUser(user) {
    return (
        user.name.trim().length <= MAX_USER_NAME_LENGTH &&
        user.age >= MIN_USER_AGE &&
        user.age <= MAX_USER_AGE
    );
}

function normalizeUserData(user) {
    user.name = user.name.trim();
}

function validateUserData(rejectArray = true) {
    return (req, res, next) => {
        const isBodyArray = Array.isArray(req.body);

        if (rejectArray && isBodyArray) {
            const error = new Error("Invalid request");
            error.status = 400;
            return next(error);
        }

        const isValidBody = isBodyArray
            ? req.body.length > 0 &&
              req.body.every((user) => assertUserBody(user))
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
                `Invalid request: name must not exceed ${MAX_USER_NAME_LENGTH} characters and age must be between ${MIN_USER_AGE} and ${MAX_USER_AGE}`,
            );
            error.status = 400;
            return next(error);
        }

        console.log("User data validation passed");

        if (isBodyArray) {
            req.body.forEach(normalizeUserData);
        } else {
            normalizeUserData(req.body);
        }

        next();
    };
}

function assertUserBodyPatch(user) {
    if (!user || typeof user !== "object" || Array.isArray(user)) {
        return false;
    }

    const allowedKeys = ["name", "age"];
    if (Object.keys(user).some((key) => !allowedKeys.includes(key))) {
        return false;
    }

    const { name, age } = user;

    if (name === undefined && age === undefined) return false;

    if (name !== undefined && typeof name !== "string") return false;
    if (age !== undefined && (!Number.isFinite(age) || !Number.isInteger(age)))
        return false;

    if (typeof name === "string" && name.trim().length === 0) return false;

    return true;
}

function isValidUserPatch(user) {
    const { name, age } = user ?? {};

    if (name !== undefined && name.trim().length > MAX_USER_NAME_LENGTH)
        return false;
    if (age !== undefined && (age < MIN_USER_AGE || age > MAX_USER_AGE))
        return false;

    return true;
}

function normalizeUserDataPatch(user) {
    if (user.name !== undefined) {
        user.name = user.name.trim();
    }
}

function validateUserDataPatch(req, res, next) {
    if (!assertUserBodyPatch(req.body)) {
        const error = new Error("Invalid request");
        error.status = 400;
        return next(error);
    }

    const isValidData = isValidUserPatch(req.body);

    if (!isValidData) {
        const error = new Error(
            `Invalid request: name must not exceed ${MAX_USER_NAME_LENGTH} characters and age must be between ${MIN_USER_AGE} and ${MAX_USER_AGE}`,
        );
        error.status = 400;
        return next(error);
    }

    console.log("User data validation passed");

    normalizeUserDataPatch(req.body);

    next();
}

function assertArticleBody(article) {
    if (!article || typeof article !== "object" || Array.isArray(article)) {
        return false;
    }

    const allowedKeys = ["title", "author"];

    if (Object.keys(article).some((key) => !allowedKeys.includes(key))) {
        return false;
    }

    const { title, author } = article;

    if (title === undefined || author === undefined) return false;

    if (typeof title !== "string") return false;
    if (typeof author !== "string") return false;

    if (title.trim().length === 0) return false;
    if (author.trim().length === 0) return false;

    return true;
}

function isValidArticle(article) {
    return (
        article.title.trim().length <= MAX_ARTICLE_TITLE_LENGTH &&
        article.author.trim().length <= MAX_ARTICLE_AUTHOR_LENGTH
    );
}

function normalizeArticleData(article) {
    article.title = article.title.trim();
    article.author = article.author.trim();
}

function validateArticleData(rejectArray = true) {
    return (req, res, next) => {
        const isBodyArray = Array.isArray(req.body);

        if (rejectArray && isBodyArray) {
            const error = new Error("Invalid request");
            error.status = 400;
            return next(error);
        }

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
                `Invalid request: title must not exceed ${MAX_ARTICLE_TITLE_LENGTH} characters and author must not exceed ${MAX_ARTICLE_AUTHOR_LENGTH} characters`,
            );
            error.status = 400;
            return next(error);
        }

        console.log("Article data validation passed");

        if (isBodyArray) {
            req.body.forEach(normalizeArticleData);
        } else {
            normalizeArticleData(req.body);
        }

        next();
    };
}

function assertArticleBodyPatch(article) {
    if (!article || typeof article !== "object" || Array.isArray(article)) {
        return false;
    }

    const allowedKeys = ["title", "author"];
    if (Object.keys(article).some((key) => !allowedKeys.includes(key))) {
        return false;
    }

    const { title, author } = article;

    if (title === undefined && author === undefined) return false;

    if (title !== undefined && typeof title !== "string") return false;
    if (author !== undefined && typeof author !== "string") return false;

    if (typeof title === "string" && title.trim().length === 0) return false;
    if (typeof author === "string" && author.trim().length === 0) return false;

    return true;
}

function isValidArticlePatch(article) {
    const { title, author } = article ?? {};

    if (title !== undefined && title.trim().length > MAX_ARTICLE_TITLE_LENGTH)
        return false;
    if (
        author !== undefined &&
        author.trim().length > MAX_ARTICLE_AUTHOR_LENGTH
    )
        return false;

    return true;
}

function normalizeArticleDataPatch(article) {
    if (article.title !== undefined) {
        article.title = article.title.trim();
    }

    if (article.author !== undefined) {
        article.author = article.author.trim();
    }
}

function validateArticleDataPatch(req, res, next) {
    if (!assertArticleBodyPatch(req.body)) {
        const error = new Error("Invalid request");
        error.status = 400;
        return next(error);
    }

    const isValidData = isValidArticlePatch(req.body);

    if (!isValidData) {
        const error = new Error(
            `Invalid request: title must not exceed ${MAX_ARTICLE_TITLE_LENGTH} characters and author must not exceed ${MAX_ARTICLE_AUTHOR_LENGTH} characters`,
        );
        error.status = 400;
        return next(error);
    }

    console.log("Article data validation passed");

    normalizeArticleDataPatch(req.body);

    next();
}

function validateUserQuery(req, res, next) {
    const { name, age } = req.query;

    const allowedKeys = ["name", "age"];
    const queryKeys = Object.keys(req.query);

    if (
        queryKeys.length === 0 ||
        queryKeys.some((key) => !allowedKeys.includes(key))
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        (name !== undefined && typeof name !== "string") ||
        (age !== undefined && typeof age !== "string")
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        (name !== undefined && name.trim().length === 0) ||
        (age !== undefined && age.trim().length === 0)
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        age !== undefined &&
        (!Number.isFinite(Number(age)) || !Number.isInteger(Number(age)))
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        (name !== undefined && name.trim().length > MAX_USER_NAME_LENGTH) ||
        (age !== undefined &&
            (Number(age) < MIN_USER_AGE || Number(age) > MAX_USER_AGE))
    ) {
        const error = new Error(
            `Invalid request: name must not exceed ${MAX_USER_NAME_LENGTH} characters and age must be between ${MIN_USER_AGE} and ${MAX_USER_AGE}`,
        );
        error.status = 400;
        return next(error);
    }

    console.log("User query validation passed");

    req.filter = {};

    if (name !== undefined) {
        req.filter.name = name.trim();
    }

    if (age !== undefined) {
        req.filter.age = Number(age);
    }

    next();
}

function validateArticleQuery(req, res, next) {
    const { title, author } = req.query;

    const allowedKeys = ["title", "author"];
    const queryKeys = Object.keys(req.query);

    if (
        queryKeys.length === 0 ||
        queryKeys.some((key) => !allowedKeys.includes(key))
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        (title !== undefined && typeof title !== "string") ||
        (author !== undefined && typeof author !== "string")
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        (title !== undefined && title.trim().length === 0) ||
        (author !== undefined && author.trim().length === 0)
    ) {
        const error = new Error("Bad Request");
        error.status = 400;
        return next(error);
    }

    if (
        (title !== undefined &&
            title.trim().length > MAX_ARTICLE_TITLE_LENGTH) ||
        (author !== undefined &&
            author.trim().length > MAX_ARTICLE_AUTHOR_LENGTH)
    ) {
        const error = new Error(
            `Invalid request: title must not exceed ${MAX_ARTICLE_TITLE_LENGTH} characters and author must not exceed ${MAX_ARTICLE_AUTHOR_LENGTH} characters`,
        );
        error.status = 400;
        return next(error);
    }

    console.log("Article query validation passed");

    req.filter = {};

    if (title !== undefined) {
        req.filter.title = title.trim();
    }

    if (author !== undefined) {
        req.filter.author = author.trim();
    }

    next();
}

function processProjection(req, allowedFields) {
    const fields =
        typeof req.query.fields === "string" && req.query.fields.split(",");

    const isValid =
        Array.isArray(fields) &&
        fields.length > 0 &&
        fields.every((field) => allowedFields.includes(field)) &&
        new Set(fields).size === fields.length;

    if (!isValid) {
        const error = new Error("Bad Request");
        error.status = 400;
        return error;
    }

    req.projection = {};

    for (const field of fields) {
        req.projection[field] = true;
    }
}

function validateUsersProjection(req, res, next) {
    if (req.query.fields === undefined) {
        req.projection = null;
        return next();
    }

    const error = processProjection(req, ["name", "age", "id"]);

    if (error) {
        return next(error);
    }

    next();
}

function validateArticleProjection(req, res, next) {
    if (req.query.fields === undefined) {
        req.projection = null;
        return next();
    }

    const error = processProjection(req, ["title", "author", "id"]);

    if (error) {
        return next(error);
    }

    next();
}

export {
    validateUserData,
    validateArticleData,
    validateUserDataPatch,
    validateArticleDataPatch,
    validateUserQuery,
    validateArticleQuery,
    validateUsersProjection,
    validateArticleProjection,
};
