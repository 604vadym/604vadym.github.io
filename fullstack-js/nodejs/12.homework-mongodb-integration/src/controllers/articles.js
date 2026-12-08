import articles from "../model/articles.js";

async function getArticlesHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const articlesRes = await articles.get();

    if (acceptHeader.includes("text/html")) {
        res.render("ejs/articles.ejs", {
            articles: articlesRes,
        });
    } else {
        res.status(200).json(articlesRes);
    }
}

// Temporarily disabled via middleware/migrationMode.js -> migrationReadOnly(): server is currently migrating to a database (read-only mode)
function postArticleHandler(req, res) {
    res.status(201).json(articles.post(req.body));
}

async function getArticleByIdHandler(req, res, next) {
    const acceptHeader = req.headers.accept || "";
    const article = await articles.getItem(req.params.articleId);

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

// Temporarily disabled via middleware/migrationMode.js -> migrationReadOnly(): server is currently migrating to a database (read-only mode)
function putArticleByIdHandler(req, res) {
    const article = articles.put(req.params.articleId, req.body);
    res.status(200).json(article);
}

// Temporarily disabled via middleware/migrationMode.js -> migrationReadOnly(): server is currently migrating to a database (read-only mode)
function deleteArticleByIdHandler(req, res) {
    articles.delete(req.params.articleId);
    res.status(204).send();
}

async function getArticlesHandlerAPI(req, res) {
    res.status(200).json(await articles.get());
}

async function getArticleByIdHandlerAPI(req, res, next) {
    const article = await articles.getItem(req.params.articleId);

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
    deleteArticleByIdHandler,
    getArticlesHandlerAPI,
    getArticleByIdHandlerAPI,
};
