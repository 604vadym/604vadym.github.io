import express from "express";
import {
    getUsersHandlerAPI,
    getUserByIdHandlerAPI,
    getUsersStreamHandler,
    getUsersAvgAgeHandler,
    getUsersCountByAgeHandler,
    postUserHandler,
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
    validateUserProjection,
} from "../middleware/validate.js";

const router = express.Router();

router
    .route("/")
    .get(validateUserProjection, getUsersHandlerAPI)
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

router.route("/stream").get(validateUserProjection, getUsersStreamHandler);

router.route("/stats/age-average").get(getUsersAvgAgeHandler);
router.route("/stats/users-count-by-age").get(getUsersCountByAgeHandler);

router
    .route("/:userId")
    .get(getUserByIdHandlerAPI)
    .put(demoAuth, strictAuth, validateUserData(true), putUserByIdHandler)
    .patch(demoAuth, strictAuth, validateUserDataPatch, patchUserByIdHandler)
    .delete(demoAuth, strictAuth, deleteUserByIdHandler);

export default router;
