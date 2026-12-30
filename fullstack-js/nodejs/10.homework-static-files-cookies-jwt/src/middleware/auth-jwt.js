import jwt from "jsonwebtoken";

function authJWT(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        const error = new Error("Unauthorized: token required");
        error.status = 401;
        return next(error);
    }

    // Hardcoded JWT secret is used intentionally for demonstration purposes in this educational project.
    jwt.verify(
        token,
        "888888880123456789987654321001234567899876543210012345678998765432100123456789987654321088888888",
        (err, user) => {
            if (err) {
                const error = new Error("Access denied: invalid token");
                error.status = 403;
                return next(error);
            }
            req.username = user.username;
            next();
        },
    );
}

export { authJWT };
