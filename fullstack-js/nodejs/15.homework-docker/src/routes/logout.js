import express from "express";
import { getLogoutHandler } from "../controllers/logout.js";

const router = express.Router();

// GET is intentionally used instead of POST for simplicity
// and ease of navigation in this educational project.
router.route("/").get(getLogoutHandler);

export default router;
