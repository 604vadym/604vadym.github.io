import express from "express";
import {
    getUsersHandlerAPI,
    postUserHandler,
    getUserByIdHandlerAPI,
    putUserByIdHandler,
    deleteUserByIdHandler,
} from "../controllers/users.js";
import { demoAuth, strictAuth } from "../middleware/auth.js";
import { validateUserData } from "../middleware/validate.js";
import { migrationReadOnly } from "../middleware/migrationMode.js";

const router = express.Router();

router
    .route("/")
    .get(getUsersHandlerAPI)
    .post(
        migrationReadOnly,
        demoAuth,
        strictAuth,
        validateUserData,
        postUserHandler,
    );

router
    .route("/:userId")
    .get(getUserByIdHandlerAPI)
    .put(
        migrationReadOnly,
        demoAuth,
        strictAuth,
        validateUserData,
        putUserByIdHandler,
    )
    .delete(migrationReadOnly, demoAuth, strictAuth, deleteUserByIdHandler);

export default router;
