import express from "express";
import {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    patchUserByIdHandler,
    patchUsersByPropertyHandler,
    deleteUserByIdHandler,
    deleteUsersByPropertyHandler,
} from "../controllers/users.js";
import { demoAuth, strictAuth } from "../middleware/auth.js";
import {
    validateUserData,
    validateUserDataPatch,
    validateUserQuery,
    validateUsersProjection,
} from "../middleware/validate.js";

const router = express.Router();

router
    .route("/")
    .get(validateUsersProjection, getUsersHandler)
    .post(demoAuth, strictAuth, validateUserData(false), postUserHandler)
    .patch(
        demoAuth,
        strictAuth,
        validateUserDataPatch,
        validateUserQuery,
        patchUsersByPropertyHandler,
    )
    .delete(
        demoAuth,
        strictAuth,
        validateUserQuery,
        deleteUsersByPropertyHandler,
    );

router
    .route("/:userId")
    .get(getUserByIdHandler)
    .put(demoAuth, strictAuth, validateUserData(true), putUserByIdHandler)
    .patch(demoAuth, strictAuth, validateUserDataPatch, patchUserByIdHandler)
    .delete(demoAuth, strictAuth, deleteUserByIdHandler);

router.route("/strict").post(
    demoAuth,
    (req, res, next) => {
        req.headers["x-require-auth"] = "true";
        next();
    },
    strictAuth,
    validateUserData(false),
    postUserHandler,
);

export default router;
