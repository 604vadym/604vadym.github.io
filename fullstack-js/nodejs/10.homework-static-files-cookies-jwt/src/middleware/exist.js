import users from "../model/users.js";
import articles from "../model/articles.js";

function checkUserExists(req, res, next) {
    if (!users.isExists(req.params.userId)) {
        const error = new Error("Користувача не знайдено");
        error.status = 404;
        return next(error);
    }

    console.log("User exists check passed");

    next();
}

function checkArticleExists(req, res, next) {
    if (!articles.isExists(req.params.articleId)) {
        const error = new Error("Статтю не знайдено");
        error.status = 404;
        return next(error);
    }

    console.log("Article exists check passed");

    next();
}

export { checkUserExists, checkArticleExists };
