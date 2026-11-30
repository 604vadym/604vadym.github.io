import articles from "../model/articles.mjs";

function getArticlesHandler(req, res) {
    res.status(200).json(articles.get());
}

function postArticleHandler(req, res) {
    res.status(201).json(articles.post(req.body));
}

function getArticleByIdHandler(req, res) {
    const article = articles.getItem(req.params.articleId);
    res.status(200).json(article);
}

function putArticleByIdHandler(req, res) {
    const article = articles.put(req.params.articleId, req.body);
    res.status(200).json(article);
}

function deleteArticleByIdHandler(req, res) {
    articles.delete(req.params.articleId);
    res.status(204).send();
}

export {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
};
