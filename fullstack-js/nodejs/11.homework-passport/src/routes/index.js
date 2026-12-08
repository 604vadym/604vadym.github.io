import express from "express";
import rootRouter from "./root.js";
import usersRouter from "./users.js";
import usersAPIRouter from "./users-api.js";
import articlesRouter from "./articles.js";
import articlesAPIRouter from "./articles-api.js";
import themeRouter from "./theme.js";
import registerRouter from "./register.js";
import loginRouter from "./login.js";
import logoutRouter from "./logout.js";
import protectedRouter from "./protected.js";

const router = express.Router();

router.use("/users", usersRouter);
router.use("/api/users", usersAPIRouter);
router.use("/articles", articlesRouter);
router.use("/api/articles", articlesAPIRouter);
router.use("/theme", themeRouter);
// Authentication-state redirects are intentionally omitted.
// Login, registration and logout pages may remain accessible in the UI
// regardless of the current authentication state.
// Protected routes retain their authentication checks.
router.use("/register", registerRouter);
router.use("/login", loginRouter);
router.use("/logout", logoutRouter);
router.use("/protected", protectedRouter);
router.use("/", rootRouter);

export default router;
