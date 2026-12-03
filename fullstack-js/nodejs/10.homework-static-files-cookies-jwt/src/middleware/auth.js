function demoAuth(req, res, next) {
    const authHeader = req.headers["authorization"];

    if (authHeader) {
        console.log("Header authorization provided");
    } else {
        console.log("Header authorization not provided");
    }

    next();
}

function strictAuth(req, res, next) {
    const requireAuth = req.headers["x-require-auth"] === "true";

    if (requireAuth) {
        const authHeader = req.headers["authorization"];
        const [type, credentials] = authHeader?.trim().split(/\s+/) ?? [];

        if (!authHeader || !credentials) {
            const error = new Error("Неавторизовано: облікові дані не надано");
            error.status = 401;
            return next(error);
        }

        if (type !== "Basic") {
            const error = new Error(
                "Неавторизовано: некоректний формат авторизації",
            );
            error.status = 401;
            return next(error);
        }

        console.log("Strict authentication passed");
    }

    next();
}

export { demoAuth, strictAuth };
