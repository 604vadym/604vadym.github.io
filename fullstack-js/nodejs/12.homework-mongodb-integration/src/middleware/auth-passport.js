import { isAuthenticated } from "../utils/helpers.js";

function authPassport(req, res, next) {
    if (!isAuthenticated(req)) {
        const error = new Error(
            "Unauthorized: please log in to access this page",
        );
        error.status = 401;
        return next(error);
    }

    next();
}

export { authPassport };
