function demoAuth(req, res, next) {
    const authHeader = req.headers["authorization"];

    if (authHeader) {
        console.log("Header authorization provided");
    } else {
        console.log("Header authorization not provided");
    }

    next();
}

// Basic Authentication is implemented for demonstration purposes only.
// The middleware checks the Authorization header format but does not
// decode or verify the actual username and password.
// Any non-empty value after the "Basic" scheme is accepted.
// This implementation is not suitable for production use.
function strictAuth(req, res, next) {
    const requireAuth = req.headers["x-require-auth"] === "true";

    if (requireAuth) {
        const authHeader = req.headers["authorization"];
        const [type, credentials] = authHeader?.trim().split(/\s+/) ?? [];

        if (!authHeader || !credentials) {
            const error = new Error("Unauthorized: credentials not provided");
            error.status = 401;
            return next(error);
        }

        if (type !== "Basic") {
            const error = new Error(
                "Unauthorized: invalid authorization format",
            );
            error.status = 401;
            return next(error);
        }

        console.log("Strict authentication passed");
    }

    next();
}

export { demoAuth, strictAuth };
