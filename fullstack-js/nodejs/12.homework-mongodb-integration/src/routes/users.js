import express from "express";
import {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
} from "../controllers/users.js";
import { demoAuth, strictAuth } from "../middleware/auth.js";
import { validateUserData } from "../middleware/validate.js";
import { migrationReadOnly } from "../middleware/migrationMode.js";

const router = express.Router();

router
    .route("/")
    .get(getUsersHandler)
    .post(
        migrationReadOnly,
        demoAuth,
        strictAuth,
        validateUserData,
        postUserHandler,
    );

router
    .route("/:userId")
    .get(getUserByIdHandler)
    .put(
        migrationReadOnly,
        demoAuth,
        strictAuth,
        validateUserData,
        putUserByIdHandler,
    )
    .delete(migrationReadOnly, demoAuth, strictAuth, deleteUserByIdHandler);

router.route("/strict").post(
    migrationReadOnly,
    demoAuth,
    (req, res, next) => {
        req.headers["x-require-auth"] = "true";
        next();
    },
    strictAuth,
    validateUserData,
    postUserHandler,
);

export default router;
