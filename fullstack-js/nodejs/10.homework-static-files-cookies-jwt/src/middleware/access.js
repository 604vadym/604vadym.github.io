function demoArticleAccess(req, res, next) {
    const requireStrictAccess =
        req.headers["x-require-strict-access"] === "true";

    if (requireStrictAccess) {
        const authHeader = req.headers["authorization"];
        const [type, role] = authHeader?.trim().split(/\s+/) ?? [];
        const method = req.method;

        if (method === "POST" || method === "PUT" || method === "DELETE") {
            if (!authHeader) {
                const error = new Error("Доступ заборонено");
                error.status = 403;
                return next(error);
            }

            if (type !== "Basic") {
                const error = new Error(
                    "Доступ заборонено: некоректний формат авторизації",
                );
                error.status = 403;
                return next(error);
            }

            if (!role) {
                const error = new Error(
                    "Доступ заборонено: необхідно вказати роль",
                );
                error.status = 403;
                return next(error);
            }
        }

        if (method === "DELETE" && role !== "admin") {
            const error = new Error(
                "Доступ заборонено: потрібні права адміністратора",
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
