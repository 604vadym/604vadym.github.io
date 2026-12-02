import express from "express";
import rootRouter from "./root.js";
import usersRouter from "./users.js";
import usersAPIRouter from "./users-api.js";
import articlesRouter from "./articles.js";
import articlesAPIRouter from "./articles-api.js";

const router = express.Router();

router.use("/users", usersRouter);
router.use("/api/users", usersAPIRouter);
router.use("/articles", articlesRouter);
router.use("/api/articles", articlesAPIRouter);
router.use("/", rootRouter);

export default router;
