import express from "express";
import {
    getThemeHandler,
    getThemeDarkHandler,
    getThemeLightHandler,
} from "../controllers/theme.js";

const router = express.Router();

// Theme switching uses GET routes intentionally to allow manual browser-based
// testing through simple links, without a separate frontend or fetch requests.
router.route("/").get(getThemeHandler);
router.route("/dark").get(getThemeDarkHandler);
router.route("/light").get(getThemeLightHandler);

export default router;
