import articles from "../model/articles.js";
import { getItemsStream } from "./utils/stream.js";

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

async function getArticlesHandlerAPI(req, res) {
    res.status(200).json(await articles.getAll(req.projection));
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

async function getArticleByIdHandlerAPI(req, res, next) {
    const article = await articles.getOneById(req.params.articleId);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

async function getArticlesStreamHandler(req, res, next) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(200);

    try {
        await getItemsStream(res, articles, req.projection);
    } catch (err) {
        return next(err);
    }
}

async function getArticlesAuthorsUniqueCountHandler(req, res) {
    const result = await articles.getPropertyUniqueCount("author");

    res.status(200).json(result);
}

async function getArticlesCountByAuthorHandler(req, res) {
    const result = await articles.getItemsCountByProperty("author", -1);

    res.status(200).json(result);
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

export {
    getArticlesHandler,
    getArticlesHandlerAPI,
    getArticleByIdHandler,
    getArticleByIdHandlerAPI,
    getArticlesStreamHandler,
    getArticlesAuthorsUniqueCountHandler,
    getArticlesCountByAuthorHandler,
    postArticleHandler,
    putArticleByIdHandler,
    patchArticleByIdHandler,
    patchArticlesByPropertyHandler,
    deleteArticleByIdHandler,
    deleteArticlesByPropertyHandler,
};
