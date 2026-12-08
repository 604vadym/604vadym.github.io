import express from "express";
import {
    getArticlesHandlerAPI,
    postArticleHandler,
    getArticleByIdHandlerAPI,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
} from "../controllers/articles.js";
import { demoAuth } from "../middleware/auth.js";
import { validateArticleData } from "../middleware/validate.js";
import { demoArticleAccess } from "../middleware/access.js";
import { migrationReadOnly } from "../middleware/migrationMode.js";

const router = express.Router();

router
    .route("/")
    .get(getArticlesHandlerAPI)
    .post(
        migrationReadOnly,
        demoAuth,
        demoArticleAccess,
        validateArticleData,
        postArticleHandler,
    );

router
    .route("/:articleId")
    .get(getArticleByIdHandlerAPI)
    .put(
        migrationReadOnly,
        demoAuth,
        demoArticleAccess,
        validateArticleData,
        putArticleByIdHandler,
    )
    .delete(
        migrationReadOnly,
        demoAuth,
        demoArticleAccess,
        deleteArticleByIdHandler,
    );

export default router;
