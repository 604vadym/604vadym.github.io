# MongoDB Atlas Integration and Data Retrieval

## Description

An Express.js application demonstrating integration with MongoDB Atlas using the official MongoDB Node.js Driver.

The project focuses on establishing a database connection, retrieving documents from MongoDB collections and displaying the retrieved data through server-rendered HTML pages and JSON API endpoints.

The implementation covers three main features:

- **MongoDB Connection** – Establishes a connection to MongoDB Atlas using the official MongoDB Node.js Driver and environment-based configuration.
- **Data Retrieval** – Retrieves user and article documents from MongoDB collections using reusable storage functionality.
- **Data Display** – Renders retrieved documents using Pug and EJS templates and provides corresponding JSON API endpoints.

## Educational Scope and Limitations

This project is an educational implementation focused on demonstrating MongoDB Atlas integration and basic read operations in an Express.js application.

Several aspects are intentionally simplified to keep the implementation within the scope of the assignment, avoid unnecessary complexity and make the functionality easy to test manually.

In particular:

- **Read-only database access** – MongoDB integration currently supports retrieving documents only. Create, update and delete operations have not yet been migrated to MongoDB.
- **No read-time document validation** – Documents retrieved from MongoDB are assumed to have the expected structure. Data validation is planned as part of the write operations in the next implementation stage.
- **Temporarily disabled mutation routes** – POST, PUT and DELETE endpoints for users and articles return `503 Service Unavailable` while the application is undergoing migration to database-backed storage.
- **Incomplete storage implementation** – The shared `Storage` class currently implements only document retrieval methods. Methods for creating, updating and deleting documents remain unimplemented.
- **Existing authentication storage** – Registration credentials continue to use a separate in-memory `Map` and are not stored in MongoDB. Registered accounts are lost when the server restarts.
- **No automatic data seeding** – The application does not populate MongoDB collections with sample documents. Data must be added to the corresponding collections manually through MongoDB Atlas or another MongoDB client.
- **Basic database configuration** – Connection settings are provided through environment variables. Additional configuration and infrastructure for production deployment are outside the scope of this assignment.

These choices are deliberate and should not be interpreted as a complete database-backed application or production-ready architecture.

## MongoDB Atlas Integration

The application uses the official `mongodb` Node.js Driver to connect to MongoDB Atlas.

The database connection is configured through environment variables.

**Environment variables**

| Variable      | Description                                  |
| ------------- | -------------------------------------------- |
| `MONGODB_URI` | MongoDB Atlas connection string              |
| `DB_NAME`     | Name of the database used by the application |

Create a `.env` file in the project root based on `.env.example`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
DB_NAME=Test
```

The `.env` file is excluded from version control through `.gitignore`.

The `connectDB()` function in `src/db.js` establishes the connection and returns the database instance.

The database instance is cached and reused by subsequent database operations.

The Express server starts only after a successful database connection. If the connection fails, the application logs the error and terminates instead of starting without database access.

**Graceful Shutdown**

The application implements graceful shutdown handling for `SIGINT` and `SIGTERM` signals. When a shutdown signal is received, the HTTP server stops accepting new connections and waits for existing requests to complete. After the HTTP server is closed, the MongoDB client connection is closed to release database resources.

## Database Structure

The application uses two MongoDB collections:

| Collection | Description            | Document Fields |
| ---------- | ---------------------- | --------------- |
| `Users`    | Stores user records    | `name`          |
| `Articles` | Stores article records | `title`         |

MongoDB automatically assigns an `_id` field of type `ObjectId` to each document.

Example user document:

```json
{
    "_id": "ObjectId",
    "name": "John"
}
```

Example article document:

```json
{
    "_id": "ObjectId",
    "title": "Introduction to Node.js"
}
```

The collection names are specified in the corresponding storage model files:

- `src/model/users.js`
- `src/model/articles.js`

The application expects the documents to contain the fields used by the corresponding HTML templates.

## Data Access Layer

The application uses a shared `Storage` class located in `src/model/storage.js` to encapsulate MongoDB collection access.

The class receives a collection name through its constructor and obtains the corresponding collection using the shared database connection.

The current implementation provides two read operations:

| Method        | Description                                         |
| ------------- | --------------------------------------------------- |
| `get()`       | Retrieves all documents from the collection         |
| `getItem(id)` | Retrieves a single document by its MongoDB ObjectId |

**Document retrieval**

The `get()` method uses MongoDB's `find({})` query followed by `toArray()` to retrieve all documents from the collection.

**Single document retrieval**

The `getItem(id)` method:

- Validates the supplied identifier using `ObjectId.isValid()`.
- Converts the identifier into a MongoDB `ObjectId`.
- Uses `findOne()` to retrieve the corresponding document.
- Returns `null` if the identifier is invalid or the document does not exist.

The `Users` and `Articles` models reuse the shared `Storage` implementation with their respective collection names.

## Data Retrieval and Display

The application retrieves database documents through Express controllers and passes them to the corresponding server-side templates.

### HTML Pages

| Method | Endpoint               | Description                             |
| ------ | ---------------------- | --------------------------------------- |
| GET    | `/users`               | Retrieves and displays all users        |
| GET    | `/users/:userId`       | Retrieves and displays a user by ID     |
| GET    | `/articles`            | Retrieves and displays all articles     |
| GET    | `/articles/:articleId` | Retrieves and displays an article by ID |

User pages are rendered using Pug templates, while article pages use EJS templates.

The list pages display the total number of retrieved documents and provide links to individual resource pages.

The detail pages display the document's data and MongoDB identifier.

The `/users` and `/articles` routes also support content negotiation through the `Accept` request header:

- `text/html` – Renders the corresponding Pug or EJS template.
- Other values or missing Accept header – Returns the retrieved documents as JSON.

### JSON API

Dedicated API routes provide direct access to the retrieved database documents.

**Users API**

| Method | Endpoint             | Description            |
| ------ | -------------------- | ---------------------- |
| GET    | `/api/users`         | Retrieves all users    |
| GET    | `/api/users/:userId` | Retrieves a user by ID |

**Articles API**

| Method | Endpoint                   | Description                |
| ------ | -------------------------- | -------------------------- |
| GET    | `/api/articles`            | Retrieves all articles     |
| GET    | `/api/articles/:articleId` | Retrieves an article by ID |

Individual resource endpoints return the corresponding MongoDB document.

If a requested document does not exist or the supplied identifier is invalid, the application returns a `404 Not Found` response.

## Temporarily Disabled Operations

The application is currently operating in read-only migration mode.

The `migrationReadOnly` middleware in `src/middleware/migrationMode.js` disables data modification endpoints by returning `503 Service Unavailable`.

The following operations are temporarily unavailable:

| Method | Endpoint                   | Status   |
| ------ | -------------------------- | -------- |
| POST   | `/users`                   | Disabled |
| PUT    | `/users/:userId`           | Disabled |
| DELETE | `/users/:userId`           | Disabled |
| POST   | `/api/users`               | Disabled |
| PUT    | `/api/users/:userId`       | Disabled |
| DELETE | `/api/users/:userId`       | Disabled |
| POST   | `/articles`                | Disabled |
| PUT    | `/articles/:articleId`     | Disabled |
| DELETE | `/articles/:articleId`     | Disabled |
| POST   | `/api/articles`            | Disabled |
| PUT    | `/api/articles/:articleId` | Disabled |
| DELETE | `/api/articles/:articleId` | Disabled |

The corresponding storage methods for creating, updating and deleting documents have not yet been implemented in the MongoDB-based storage layer.

These restrictions are intentional and allow the database integration and read operations to be demonstrated independently of the remaining migration work.

## Error Handling

The application uses centralized Express error-handling middleware.

The error-handling functionality includes:

- A dedicated `404 Not Found` handler for unknown routes and missing resources.
- A global error handler for application and database errors.
- HTTP status codes associated with individual errors.
- Server-side logging of error details and stack traces for unexpected server errors.

Errors occurring during asynchronous database operations are forwarded to the global error handler through Express 5's asynchronous error handling.

## Installation and Usage

**Requirements:**

- **Node.js** – v20.19.0 or later.

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/12.homework-mongodb-integration
    ```

3. Install dependencies:

    ```bash
    npm install
    ```

4. Create a `.env` file based on `.env.example` and configure the MongoDB Atlas connection string and database name.

5. Make sure MongoDB Atlas is configured to allow connections from your IP address and that the database user has the required read permissions.

6. Add sample documents to the `Users` and `Articles` collections in the configured MongoDB database through MongoDB Atlas or another MongoDB client. Automatic data seeding is not implemented.

7. Start the development server:

    ```bash
    npm run dev
    ```

    Or start the server directly:

    ```bash
    npm start
    ```

The server runs at `http://localhost:3000`.

## Manual Testing

The database integration can be tested directly through a web browser and HTTP requests.

- Open `/users` and verify that user documents are retrieved from MongoDB and displayed using the Pug template.
- Open `/articles` and verify that article documents are retrieved from MongoDB and displayed using the EJS template.
- Open an individual user or article page and verify that the corresponding document is retrieved using its MongoDB ObjectId.
- Open `/api/users` and `/api/articles` and verify that the endpoints return JSON arrays containing the database documents.
- Request individual resources through `/api/users/:userId` and `/api/articles/:articleId` and verify that the corresponding JSON documents are returned.
- Try requesting a resource using an invalid or non-existent ObjectId and verify that the server returns `404 Not Found`.
- Verify that the list pages display an appropriate empty state when the corresponding MongoDB collection contains no documents.
- Try accessing the temporarily disabled POST, PUT and DELETE endpoints and verify that the server returns `503 Service Unavailable`.

## Remaining Limitations from Previous Implementation

The MongoDB integration focuses on data retrieval. Some authentication and session-management components from the previous implementation remain unchanged and retain their original educational limitations.

- **In-memory credential storage** – User credentials are still stored in an in-memory `Map` rather than MongoDB. Registered accounts are lost when the server restarts.
- **Authentication-state redirects** – Login, registration and logout pages do not implement automatic redirects based on the user's authentication state. This affects UI navigation only; protected routes retain their authentication checks.
- **Plain-text passwords** – Passwords are stored without hashing. This is intentionally simplified for demonstration purposes and is not suitable for real applications.
- **Minimal input validation** – Registration and login perform basic checks for required fields and minimum password length. Comprehensive email validation and password-strength requirements are not implemented.
- **Hardcoded session secret** – A fixed session secret is used instead of environment-based configuration.
- **Default session storage** – The default in-memory session store provided by `express-session` is used. Sessions are not persisted across server restarts.
- **Simplified session security** – The session cookie uses the `httpOnly` option and enables `secure` in production mode. Explicit `sameSite` configuration and CSRF protection are not implemented.
- **GET-based logout** – Logout is performed through a GET route for simplicity and ease of navigation.
- **Unescaped error messages** – Error messages are displayed in HTML responses without filtering or HTML escaping. This is an intentional educational simplification and is not suitable for production use.

These limitations apply to the retained authentication and session-management functionality. They are separate from the MongoDB data retrieval implementation and should not be considered production-ready security practices.
