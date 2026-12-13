import articles from "../model/articles.js";

async function getArticlesHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const articlesRes = await articles.getAll(req.projection);

    if (acceptHeader.includes("text/html")) {
        res.render("ejs/articles.ejs", {
            articles: articlesRes,
        });
    } else {
        res.status(200).json(articlesRes);
    }
}

async function getArticleByIdHandler(req, res, next) {
    const acceptHeader = req.headers.accept || "";
    const article = await articles.getOneById(req.params.articleId);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    if (acceptHeader.includes("text/html")) {
        res.render("ejs/article-detail.ejs", {
            article,
        });
    } else {
        res.status(200).json(article);
    }
}

async function postArticleHandler(req, res) {
    res.status(201).json(
        Array.isArray(req.body)
            ? await articles.insertMany(req.body)
            : await articles.insertOne(req.body),
    );
}

async function putArticleByIdHandler(req, res, next) {
    const article = await articles.replaceOne(req.params.articleId, req.body);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

async function patchArticleByIdHandler(req, res, next) {
    const article = await articles.updateOne(req.params.articleId, req.body);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

async function patchArticlesByPropertyHandler(req, res, next) {
    const result = await articles.updateMany(req.filter, req.body);

    res.status(200).json(result);
}

async function deleteArticleByIdHandler(req, res, next) {
    const isDeleted = await articles.deleteOne(req.params.articleId);

    if (!isDeleted) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(204).send();
}

async function deleteArticlesByPropertyHandler(req, res, next) {
    const isDeleted = await articles.deleteMany(req.filter);

    if (!isDeleted) {
        const error = new Error("No articles found matching the filter");
        error.status = 404;
        return next(error);
    }

    res.status(204).send();
}

async function getArticlesHandlerAPI(req, res) {
    res.status(200).json(await articles.getAll(req.projection));
}

async function getArticleByIdHandlerAPI(req, res, next) {
    const article = await articles.getOneById(req.params.articleId);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

export {
    getArticlesHandler,
    getArticleByIdHandler,
    postArticleHandler,
    putArticleByIdHandler,
    patchArticleByIdHandler,
    patchArticlesByPropertyHandler,
    deleteArticleByIdHandler,
    deleteArticlesByPropertyHandler,
    getArticlesHandlerAPI,
    getArticleByIdHandlerAPI,
};
