import express from "express";
import {
    getThemeHandler,
    getThemeDarkHandler,
    getThemeLightHandler,
} from "../controllers/theme.js";

const router = express.Router();

router.route("/").get(getThemeHandler);
router.route("/dark").get(getThemeDarkHandler);
router.route("/light").get(getThemeLightHandler);

export default router;
