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

const router = express.Router();

router
    .route("/")
    .get(getUsersHandlerAPI)
    .post(demoAuth, strictAuth, validateUserData, postUserHandler);

router
    .route("/:userId")
    .get(getUserByIdHandlerAPI)
    .put(demoAuth, strictAuth, validateUserData, putUserByIdHandler)
    .delete(demoAuth, strictAuth, deleteUserByIdHandler);

export default router;
