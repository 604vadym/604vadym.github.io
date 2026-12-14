import { getTheme, isAuthenticated } from "../utils/helpers.js";

function locals(req, res, next) {
    res.locals.isAuth = isAuthenticated(req);
    res.locals.theme = getTheme(req);

    next();
}

export { locals };
