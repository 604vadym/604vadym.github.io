import express from "express";
import {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
    putArticleByIdHandler,
    deleteArticleByIdHandler,
} from "../controllers/articles.mjs";
import { demoAuth } from "../middleware/auth.mjs";
import { validateArticleData } from "../middleware/validate.mjs";
import { checkArticleExists } from "../middleware/exist.mjs";
import { demoArticleAccess } from "../middleware/access.mjs";

const router = express.Router();

router
    .route("/")
    .get(getArticlesHandler)
    .post(demoAuth, demoArticleAccess, validateArticleData, postArticleHandler);

router
    .route("/:articleId")
    .get(checkArticleExists, getArticleByIdHandler)
    .put(
        demoAuth,
        demoArticleAccess,
        checkArticleExists,
        validateArticleData,
        putArticleByIdHandler,
    )
    .delete(
        demoAuth,
        demoArticleAccess,
        checkArticleExists,
        deleteArticleByIdHandler,
    );

router.route("/strict").post(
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
