import articles from "../model/articles.js";

async function getArticlesHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const articlesRes = await articles.getMany();

    if (acceptHeader.includes("text/html")) {
        res.render("ejs/articles.ejs", {
            articles: articlesRes,
        });
    } else {
        res.status(200).json(articlesRes);
    }
}

async function postArticleHandler(req, res) {
    res.status(201).json(
        Array.isArray(req.body)
            ? await articles.postMany(req.body)
            : await articles.postOne(req.body),
    );
}

async function getArticleByIdHandler(req, res, next) {
    const acceptHeader = req.headers.accept || "";
    const article = await articles.getOne(req.params.articleId);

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

async function putArticleByIdHandler(req, res, next) {
    const article = await articles.putOne(req.params.articleId, req.body);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

async function patchArticleByIdHandler(req, res, next) {
    const article = await articles.patchOne(req.params.articleId, req.body);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

async function patchArticlesByPropertyHandler(req, res, next) {
    const result = await articles.patchMany(req.filter, req.body);

    res.status(200).json(result);
}

function deleteArticleByIdHandler(req, res) {
    articles.delete(req.params.articleId);
    res.status(204).send();
}

async function getArticlesHandlerAPI(req, res) {
    res.status(200).json(await articles.getMany());
}

async function getArticleByIdHandlerAPI(req, res, next) {
    const article = await articles.getOne(req.params.articleId);

    if (!article) {
        const error = new Error("Article not found");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(article);
}

export {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
    putArticleByIdHandler,
    patchArticleByIdHandler,
    patchArticlesByPropertyHandler,
    deleteArticleByIdHandler,
    getArticlesHandlerAPI,
    getArticleByIdHandlerAPI,
};
