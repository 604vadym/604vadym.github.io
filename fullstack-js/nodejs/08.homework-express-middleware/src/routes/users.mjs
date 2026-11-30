import express from "express";
import {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
} from "../controllers/users.mjs";
import { demoAuth, strictAuth } from "../middleware/auth.mjs";
import { validateUserData } from "../middleware/validate.mjs";
import { checkUserExists } from "../middleware/exist.mjs";

const router = express.Router();

router
    .route("/")
    .get(getUsersHandler)
    .post(demoAuth, strictAuth, validateUserData, postUserHandler);

router
    .route("/:userId")
    .get(checkUserExists, getUserByIdHandler)
    .put(
        demoAuth,
        strictAuth,
        checkUserExists,
        validateUserData,
        putUserByIdHandler,
    )
    .delete(demoAuth, strictAuth, checkUserExists, deleteUserByIdHandler);

router.route("/strict").post(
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
