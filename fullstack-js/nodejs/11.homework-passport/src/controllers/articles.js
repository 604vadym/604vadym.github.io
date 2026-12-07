import articles from "../model/articles.js";

function getArticlesHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const articlesRes = articles.get();

    if (acceptHeader.includes("text/html")) {
        res.render("ejs/articles.ejs", {
            articles: articlesRes,
        });
    } else {
        res.status(200).json(articlesRes);
    }
}

function postArticleHandler(req, res) {
    res.status(201).json(articles.post(req.body));
}

function getArticleByIdHandler(req, res) {
    const acceptHeader = req.headers.accept || "";
    const article = articles.getItem(req.params.articleId);

    if (acceptHeader.includes("text/html")) {
        res.render("ejs/article-detail.ejs", {
            article,
        });
    } else {
        res.status(200).json(article);
    }
}

function putArticleByIdHandler(req, res) {
    const article = articles.put(req.params.articleId, req.body);
    res.status(200).json(article);
}

function deleteArticleByIdHandler(req, res) {
    articles.delete(req.params.articleId);
    res.status(204).send();
}

function getArticlesHandlerAPI(req, res) {
    res.status(200).json(articles.get());
}

function getArticleByIdHandlerAPI(req, res) {
    const article = articles.getItem(req.params.articleId);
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
