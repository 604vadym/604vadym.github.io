import express from "express";
import {
    getRegisterHandler,
    postRegisterHandler,
} from "../controllers/register.js";

const router = express.Router();

router.route("/").get(getRegisterHandler);
router.route("/").post(postRegisterHandler);

export default router;
