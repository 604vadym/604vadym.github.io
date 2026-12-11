import express from "express";
import {
    getArticlesHandlerAPI,
    postArticleHandler,
    getArticleByIdHandlerAPI,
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
    .post(demoAuth, demoArticleAccess, validateArticleData, postArticleHandler)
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
    .route("/:articleId")
    .get(getArticleByIdHandlerAPI)
    .put(
        demoAuth,
        demoArticleAccess,
        validateArticleData,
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
