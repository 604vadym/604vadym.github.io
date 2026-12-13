import express from "express";
import {
    getUsersHandlerAPI,
    postUserHandler,
    getUserByIdHandlerAPI,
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
    .get(validateUsersProjection, getUsersHandlerAPI)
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
    .get(getUserByIdHandlerAPI)
    .put(demoAuth, strictAuth, validateUserData(true), putUserByIdHandler)
    .patch(demoAuth, strictAuth, validateUserDataPatch, patchUserByIdHandler)
    .delete(demoAuth, strictAuth, deleteUserByIdHandler);

export default router;
