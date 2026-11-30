import express from "express";
import router from "./routes/index.mjs";
import { notFoundHandler, errorHandler } from "./middleware/error.mjs";
import { logRequests } from "./middleware/log.mjs";
// Реалізація EXPRESS сервера відповідно до завдання, описаного у файлі ASSIGNMENT.md

const PORT = 3000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logRequests);
app.use(router);
app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log("");
    console.log("Middleware Demo Server");
    console.log("Available routes:");
    console.log("  GET    / - Root route");
    console.log("  GET    /users - List all users");
    console.log("  POST   /users - Create user (demo auth)");
    console.log("  GET    /users/:userId - Get user by ID");
    console.log("  PUT    /users/:userId - Update user (demo auth)");
    console.log("  DELETE /users/:userId - Delete user (demo auth)");
    console.log("  GET    /articles - List all articles");
    console.log("  POST   /articles - Create article (demo access control)");
    console.log("  GET    /articles/:articleId - Get article by ID");
    console.log(
        "  PUT    /articles/:articleId - Update article (demo access control)",
    );
    console.log(
        "  DELETE /articles/:articleId - Delete article (demo access control)",
    );
    console.log("");
    console.log("Strict Mode Routes (require authentication):");
    console.log("  POST   /users/strict - Create user (requires auth)");
    console.log(
        "  POST   /articles/strict - Create article (requires auth & access control)",
    );
    console.log("");
    console.log("Middleware Features:");
    console.log("  Request logging for all routes");
    console.log("  Data validation for POST/PUT operations");
    console.log("  Resource existence checking");
    console.log("  Demo authentication (logs but allows through)");
    console.log("  Strict authentication (for /strict routes)");
    console.log("  Demo access control (for articles)");
    console.log("");
    console.log("To test strict authentication, use:");
    console.log("  curl -X POST http://localhost:3000/users/strict \\");
    console.log('    -H "Content-Type: application/json" \\');
    console.log('    -H "Authorization: Basic dGVzdDp0ZXN0" \\');
    console.log('    -d \'{"name":"Test User"}\'');
});

export { server, app };
