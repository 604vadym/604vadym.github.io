// Article access checks are also demonstration-only.
// The middleware checks the provided Authorization header and role value
// but does not decode or verify actual Basic Authentication credentials.
// This implementation is not suitable for production use.
function demoArticleAccess(req, res, next) {
    const requireStrictAccess =
        req.headers["x-require-strict-access"] === "true";

    if (requireStrictAccess) {
        const authHeader = req.headers["authorization"];
        const [type, role] = authHeader?.trim().split(/\s+/) ?? [];
        const method = req.method;

        if (method === "POST" || method === "PUT" || method === "DELETE") {
            if (!authHeader) {
                const error = new Error("Access denied");
                error.status = 403;
                return next(error);
            }

            if (type !== "Basic") {
                const error = new Error(
                    "Access denied: invalid authorization format",
                );
                error.status = 403;
                return next(error);
            }

            if (!role) {
                const error = new Error(
                    "Access denied: role must be specified",
                );
                error.status = 403;
                return next(error);
            }
        }

        if (method === "DELETE" && role !== "admin") {
            const error = new Error(
                "Access denied: administrator privileges required",
            );
            error.status = 403;
            return next(error);
        }

        console.log("Strict article access check passed");
    } else {
        console.log("Articles access in demo mode");
    }

    next();
}

export { demoArticleAccess };
