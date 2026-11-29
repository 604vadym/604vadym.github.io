import express from "express";
import {
    getUsersHandler,
    postUserHandler,
    getUserByIdHandler,
    putUserByIdHandler,
    deleteUserByIdHandler,
} from "../controllers/users.mjs";

const router = express.Router();

router.route("/").get(getUsersHandler).post(postUserHandler);

router
    .route("/:userId")
    .get(getUserByIdHandler)
    .put(putUserByIdHandler)
    .delete(deleteUserByIdHandler);

export default router;
