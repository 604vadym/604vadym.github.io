import express from "express";
import { authJWT } from "../middleware/auth-jwt.js";
import { getProtectedHandler } from "../controllers/protected.js";

const router = express.Router();

router.route("/").get(authJWT, getProtectedHandler);

export default router;
