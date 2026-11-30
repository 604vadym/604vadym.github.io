import users from "../model/users.mjs";
import articles from "../model/articles.mjs";

function checkUserExists(req, res, next) {
    if (!users.isExists(req.params.userId)) {
        const error = new Error("Not Found");
        error.status = 404;
        return next(error);
    }

    console.log("User exists check passed");

    next();
}

function checkArticleExists(req, res, next) {
    if (!articles.isExists(req.params.articleId)) {
        const error = new Error("Not Found");
        error.status = 404;
        return next(error);
    }

    console.log("Article exists check passed");

    next();
}

export { checkUserExists, checkArticleExists };
