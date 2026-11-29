import articles from "../model/articles.mjs";

function getArticlesHandler(req, res) {
    res.status(200).json(articles.get());
}

function postArticleHandler(req, res) {
    const article = req.body;

    if (!articles.isValid(article)) {
        res.status(400).send("Bad Request");
        return;
    }

    res.status(201).json(articles.post(articles.normalize(article)));
}

function getArticleByIdHandler(req, res) {
    const id = req.params.articleId;
    const article = articles.getItem(id);

    if (!article) {
        res.status(404).send("Not Found");
        return;
    }

    res.status(200).json(article);
}

function putArticleByIdHandler(req, res) {
    const id = req.params.articleId;
    const article = req.body;

    if (!articles.isValid(article)) {
        res.status(400).send("Bad Request");
        return;
    }

    const result = articles.put(id, articles.normalize(article));
    if (!result) {
        res.status(404).send("Not Found");
        return;
    }

    res.status(200).json(result);
}

function deleteArticleByIdHandler(req, res) {
    const id = req.params.articleId;

    const isDeleted = articles.delete(id);
    if (!isDeleted) {
        res.status(404).send("Not Found");
        return;
    }

    res.status(204).send();
}

export {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
};
