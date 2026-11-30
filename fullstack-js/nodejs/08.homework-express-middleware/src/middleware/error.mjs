function notFoundHandler(req, res, next) {
    const error = new Error("Not Found");
    error.status = 404;
    return next(error);
}

function errorHandler(err, req, res, next) {
    const statusCode = err.status || 500;
    const message = err.message || "Internal Server Error";

    console.error(
        `[Error ${statusCode}]: ${message} ${new Date().toISOString()}`,
    );

    if (statusCode >= 500) {
        console.error(err.stack);
    }

    res.status(statusCode).send(message);
}

export { notFoundHandler, errorHandler };
