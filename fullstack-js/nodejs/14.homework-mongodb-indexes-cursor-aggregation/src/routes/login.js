import express from "express";
import { getLoginHandler, postLoginHandler } from "../controllers/login.js";

const router = express.Router();

router.route("/").get(getLoginHandler);
router.route("/").post(postLoginHandler);

export default router;
