// Generates a 503 Service Unavailable error for write/mutation operations.
// POST, PUT and DELETE endpoints are temporarily disabled while the server
// is undergoing migration from in-memory storage to a database (MongoDB).
export function migrationReadOnly(req, res, next) {
    const error = new Error(
        "Service temporarily unavailable. Server is currently migrating to a database",
    );
    error.status = 503;
    next(error);
}
