import express from "express";
import {
    getArticlesHandler,
    postArticleHandler,
    getArticleByIdHandler,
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
} from "../middleware/validate.js";
import { demoArticleAccess } from "../middleware/access.js";

const router = express.Router();

router
    .route("/")
    .get(getArticlesHandler)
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
    .get(getArticleByIdHandler)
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
