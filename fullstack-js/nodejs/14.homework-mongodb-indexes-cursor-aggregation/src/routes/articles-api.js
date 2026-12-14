import express from "express";
import {
    getArticlesHandlerAPI,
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
} from "../controllers/articles.js";
import { demoAuth } from "../middleware/auth.js";
import {
    validateArticleData,
    validateArticleDataPatch,
    validateArticleQuery,
    validateArticleProjection,
} from "../middleware/validate.js";
import { demoArticleAccess } from "../middleware/access.js";

const router = express.Router();

router
    .route("/")
    .get(validateArticleProjection, getArticlesHandlerAPI)
    .post(
        demoAuth,
        demoArticleAccess,
        validateArticleData(false),
        postArticleHandler,
    )
    .patch(
        demoAuth,
        demoArticleAccess,
        validateArticleDataPatch,
        validateArticleQuery,
        patchArticlesByPropertyHandler,
    )
    .delete(
        demoAuth,
        demoArticleAccess,
        validateArticleQuery,
        deleteArticlesByPropertyHandler,
    );

router
    .route("/stream")
    .get(validateArticleProjection, getArticlesStreamHandler);

router
    .route("/stats/authors-unique-count")
    .get(getArticlesAuthorsUniqueCountHandler);

router
    .route("/stats/articles-count-by-author")
    .get(getArticlesCountByAuthorHandler);

router
    .route("/:articleId")
    .get(getArticleByIdHandlerAPI)
    .put(
        demoAuth,
        demoArticleAccess,
        validateArticleData(true),
        putArticleByIdHandler,
    )
    .patch(
        demoAuth,
        demoArticleAccess,
        validateArticleDataPatch,
        patchArticleByIdHandler,
    )
    .delete(demoAuth, demoArticleAccess, deleteArticleByIdHandler);

export default router;
