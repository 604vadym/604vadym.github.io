import jwt from "jsonwebtoken";

function authJWT(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        const error = new Error("Неавторизовано: потрібен токен");
        error.status = 401;
        return next(error);
    }

    jwt.verify(
        token,
        "888888880123456789987654321001234567899876543210012345678998765432100123456789987654321088888888",
        (err, { username }) => {
            if (err) {
                const error = new Error("Доступ заборонено: токен недійсний");
                error.status = 403;
                return next(error);
            }
            req.username = username;
            next();
        },
    );
}

export { authJWT };
