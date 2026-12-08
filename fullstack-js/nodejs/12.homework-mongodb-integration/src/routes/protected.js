import express from "express";
import { getProtectedHandler } from "../controllers/protected.js";
import { authPassport } from "../middleware/auth-passport.js";

const router = express.Router();

router.route("/").get(authPassport, getProtectedHandler);

export default router;
