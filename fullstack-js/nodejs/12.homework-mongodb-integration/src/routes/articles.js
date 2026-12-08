import express from "express";
import {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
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
    .get(getArticlesHandler)
    .post(
        migrationReadOnly,
        demoAuth,
        demoArticleAccess,
        validateArticleData,
        postArticleHandler,
    );

router
    .route("/:articleId")
    .get(getArticleByIdHandler)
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

router.route("/strict").post(
    migrationReadOnly,
    demoAuth,
    (req, res, next) => {
        req.headers["x-require-strict-access"] = "true";
        next();
    },
    demoArticleAccess,
    validateArticleData,
    postArticleHandler,
);

export default router;
