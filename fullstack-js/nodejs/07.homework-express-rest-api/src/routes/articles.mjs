import express from "express";
import {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
} from "../controllers/articles.mjs";

const router = express.Router();

router.route("/").get(getArticlesHandler).post(postArticleHandler);

router
    .route("/:articleId")
    .get(getArticleByIdHandler)
    .put(putArticleByIdHandler)
    .delete(deleteArticleByIdHandler);

export default router;
