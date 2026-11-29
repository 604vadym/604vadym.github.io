import articles from "../data/articles.mjs";
import Storage from "./storage.mjs";

class ArticleStorage extends Storage {
    isValid(article) {
        return (
            typeof article?.title === "string" &&
            article.title.trim().length > 0 &&
            Object.keys(article).length === 1
        );
    }

    normalize(article) {
        return { ...article, title: article.title.trim() };
    }
}

export default new ArticleStorage(articles);
