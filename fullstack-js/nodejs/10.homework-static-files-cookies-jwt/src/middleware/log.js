function logRequests(req, res, next) {
    const timestamp = new Date().toISOString();
    const userAgent = req.headers["user-agent"] || "Unknown";
    const ip = req.ip || req.connection.remoteAddress || "Unknown";

    console.log(
        `[${timestamp}] ${req.method} ${req.url} - IP: ${ip} - User-Agent: ${userAgent}`,
    );

    if (
        (req.method === "POST" || req.method === "PUT") &&
        Object.keys(req.body ?? {}).length > 0
    ) {
        // Demonstration-only request logger. It logs the entire request body,
        // including sensitive data such as passwords. This is intentional for
        // educational purposes and must not be used in real projects.
        console.log(`  Request body:`, JSON.stringify(req.body));
    }

    next();
}

export { logRequests };
