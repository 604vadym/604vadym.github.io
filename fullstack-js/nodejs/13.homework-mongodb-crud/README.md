# MongoDB Atlas CRUD Operations with Express

## Description

An Express.js application demonstrating integration with MongoDB Atlas using the official MongoDB Node.js Driver.

The project focuses on database connectivity, document retrieval, creation, replacement, updates and deletion in MongoDB collections. It also provides server-rendered HTML pages and dedicated JSON API endpoints.

The implementation covers the following features:

- **MongoDB Integration** – Connects to MongoDB Atlas using environment-based configuration and the official MongoDB Node.js Driver.
- **Document Retrieval** – Retrieves individual documents and collections using MongoDB `find()` and `findOne()`, with support for field projection.
- **Document Creation** – Supports inserting one document with `insertOne()` or multiple documents with `insertMany()`.
- **Document Updates** – Supports replacing a document with `replaceOne()`, updating one document with `updateOne()` and updating multiple documents with `updateMany()`.
- **Document Deletion** – Supports deleting one document with `deleteOne()` or multiple documents with `deleteMany()`.
- **Input Validation** – Validates incoming user and article data, query filters and projection fields before database operations.
- **Authentication** – Implements Passport LocalStrategy authentication with MongoDB-backed credential storage, password hashing and session management.
- **Data Display** – Renders user and article documents using Pug and EJS templates and provides corresponding JSON API endpoints.

## Educational Scope and Limitations

This project is an educational implementation focused on demonstrating MongoDB CRUD operations and their integration into an Express.js application.

The following aspects are intentionally kept within the scope of the assignment:

- **No automatic data seeding** – The application does not populate the `Users` and `Articles` collections with sample documents. These collections must be populated manually through MongoDB Atlas or another MongoDB client. Authentication credentials are created through the registration functionality.
- **No read-time document validation** – Documents retrieved from MongoDB are assumed to have the expected structure. Application-level validation is performed on incoming data, but documents inserted or modified externally are not validated when read.
- **Exact-match filters for bulk operations** – Collection-level PATCH and DELETE operations use exact-match filters on explicitly allowed fields.
- **Limited UI functionality** – The HTML interface supports document retrieval and display only. Document creation, replacement, updates and deletion are performed through HTTP requests using Postman or another HTTP client. The HTML interface does not expose all API features, such as field projection and custom query filters.

These choices keep the implementation focused on the database operations required by the assignment.

## MongoDB Atlas Integration

The application uses the official `mongodb` Node.js Driver to connect to MongoDB Atlas.

The database connection is configured through environment variables.

**Environment variables**

| Variable         | Description                                              |
| ---------------- | -------------------------------------------------------- |
| `MONGODB_URI`    | MongoDB Atlas connection string                          |
| `DB_NAME`        | Name of the database used by the application             |
| `SESSION_SECRET` | Secret used by `express-session` to sign session cookies |

Create a `.env` file in the project root based on `.env.example`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
DB_NAME=Test
SESSION_SECRET=your_long_random_session_secret
```

The `.env` file is excluded from version control through `.gitignore`.

The `dotenv/config` module loads environment variables when the application starts.

The `connectDB()` function in `src/db.js` establishes the MongoDB connection and returns the database instance. The database instance is cached and reused by subsequent database operations.

The Express server starts only after a successful database connection. If the connection fails, the application logs the error and terminates instead of starting without database access.

The MongoDB Atlas database user must have permissions to read and write documents in the configured database.

## Database Structure

The application uses three MongoDB collections:

| Collection    | Description                       | Document Fields                 |
| ------------- | --------------------------------- | ------------------------------- |
| `Users`       | Stores user records               | `name`, `age`                   |
| `Articles`    | Stores article records            | `title`, `author`               |
| `Credentials` | Stores authentication credentials | `email`, `salt`, `passwordHash` |

MongoDB automatically assigns an `_id` field of type `ObjectId` to documents when one is not supplied.

Example user document:

```json
{
    "_id": "ObjectId",
    "name": "John",
    "age": 30
}
```

Example article document:

```json
{
    "_id": "ObjectId",
    "title": "Introduction to Node.js",
    "author": "John Smith"
}
```

Example credentials document:

```json
{
    "_id": "ObjectId",
    "email": "user@example.com",
    "salt": "random_salt",
    "passwordHash": "hashed_password"
}
```

The collection names are specified in the corresponding storage model files:

- `src/model/users.js`
- `src/model/articles.js`
- `src/model/credentials.js`

The application validates incoming user and article data using the following rules:

**Users**

- `name` must be a non-empty string with a maximum length of 100 characters.
- `age` must be an integer between 0 and 120.

**Articles**

- `title` must be a non-empty string with a maximum length of 200 characters.
- `author` must be a non-empty string with a maximum length of 100 characters.

**Credentials**

- Email addresses are normalized to lowercase and checked for basic format validity.
- Passwords must contain between 7 and 128 characters during registration.
- Passwords are hashed using Node.js `scrypt` with a randomly generated salt before being stored.

## Data Access Layer

The application uses a shared `Storage` class located in `src/model/storage.js` to encapsulate MongoDB collection access.

The class receives a collection name through its constructor and obtains the corresponding collection using the shared database connection.

The implementation provides the following operations:

| Method               | MongoDB operation | Description                                                |
| -------------------- | ----------------- | ---------------------------------------------------------- |
| `getOneById()`       | `findOne()`       | Retrieves a document by its MongoDB ObjectId               |
| `getOneByProperty()` | `findOne()`       | Retrieves a document by a specified property               |
| `getAll()`           | `find()`          | Retrieves all documents, optionally applying a projection  |
| `insertOne()`        | `insertOne()`     | Inserts one document                                       |
| `insertMany()`       | `insertMany()`    | Inserts multiple documents                                 |
| `replaceOne()`       | `replaceOne()`    | Replaces one document by its ObjectId                      |
| `updateOne()`        | `updateOne()`     | Updates selected fields of one document using `$set`       |
| `updateMany()`       | `updateMany()`    | Updates selected fields of multiple documents using `$set` |
| `deleteOne()`        | `deleteOne()`     | Deletes one document by its ObjectId                       |
| `deleteMany()`       | `deleteMany()`    | Deletes multiple documents matching a filter               |

The `Storage` class is reused by the `Users`, `Articles` and `Credentials` models.

**Document Identifier Mapping**

MongoDB uses `_id` as the primary identifier for stored documents. The Storage layer encapsulates this database-specific field and exposes the identifier as `id` throughout the application.

- Incoming documents have both `id` and `_id` fields removed before write operations, keeping database-managed identifiers separate from application data.
- Retrieved documents are normalized by replacing `_id` with `id`.
- Field projections use the application-level `id` field, which is internally mapped to MongoDB's `_id`.
- Controllers, templates and API clients work exclusively with `id` and do not need to know about MongoDB's internal identifier field.

This separates the application's data representation from the database document structure.

**Document retrieval**

The `getAll()` method uses MongoDB's `find()` followed by `toArray()` to retrieve documents from a collection.

An optional projection object can be supplied to limit the returned fields.

The `getOneById()` method validates the supplied identifier using `ObjectId.isValid()`, converts it into a MongoDB `ObjectId` and retrieves the corresponding document using `findOne()`.

**Document creation**

The `insertOne()` method inserts a single document using `insertOne()`.

The `insertMany()` method inserts an array of documents using `insertMany()` and returns the inserted documents with their generated identifiers.

**Document replacement and updates**

The `replaceOne()` method replaces the entire document matching the supplied ObjectId using `replaceOne()`.

The `updateOne()` method updates selected fields of a single document using `updateOne()` and the `$set` operator.

The `updateMany()` method applies the same field updates to all documents matching the supplied filter using `updateMany()` and `$set`. It returns the `matchedCount` and `modifiedCount` values.

**Document deletion**

The `deleteOne()` method deletes a document by its ObjectId.

The `deleteMany()` method deletes all documents matching the supplied filter.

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

The detail pages display the document's data and application-level identifier (`id`).

The `/users` and `/articles` collection routes also support content negotiation through the `Accept` request header:

- `text/html` – Renders the corresponding Pug or EJS template.
- Other values or a missing `Accept` header – Returns the retrieved documents as JSON.

Individual resource routes use the same content negotiation behavior.

### JSON API

Dedicated API routes provide direct access to MongoDB documents and CRUD operations.

The API always returns JSON responses.

**Users API**

| Method | Endpoint               | Description                           |
| ------ | ---------------------- | ------------------------------------- |
| GET    | `/api/users`           | Retrieves all users                   |
| GET    | `/api/users/:userId`   | Retrieves one user by ID              |
| POST   | `/api/users`           | Inserts one user or an array of users |
| PUT    | `/api/users/:userId`   | Replaces a user document              |
| PATCH  | `/api/users/:userId`   | Updates selected fields of one user   |
| PATCH  | `/api/users?name=John` | Updates matching users                |
| DELETE | `/api/users/:userId`   | Deletes one user by ID                |
| DELETE | `/api/users?name=John` | Deletes matching users                |

**Articles API**

| Method | Endpoint                    | Description                                 |
| ------ | --------------------------- | ------------------------------------------- |
| GET    | `/api/articles`             | Retrieves all articles                      |
| GET    | `/api/articles/:articleId`  | Retrieves one article by ID                 |
| POST   | `/api/articles`             | Inserts one article or an array of articles |
| PUT    | `/api/articles/:articleId`  | Replaces an article document                |
| PATCH  | `/api/articles/:articleId`  | Updates selected fields of one article      |
| PATCH  | `/api/articles?author=John` | Updates matching articles                   |
| DELETE | `/api/articles/:articleId`  | Deletes one article by ID                   |
| DELETE | `/api/articles?author=John` | Deletes matching articles                   |

The HTML interface under `/users` and `/articles` supports document retrieval and display. Mutation operations are available through HTTP requests to the corresponding routes and return JSON responses.

## Field Projection

Collection retrieval endpoints support field projection through the `fields` query parameter.

Only explicitly allowed fields can be requested.

**Users**

```http
GET /api/users?fields=name,age
```

Example response:

```json
[
    {
        "name": "John",
        "age": 30
    }
]
```

To include the document identifier in the response:

```http
GET /api/users?fields=id,name
```

The `id` selection is internally mapped to MongoDB's `_id` field by the Storage layer. The returned document uses the application-level `id` field.

Allowed user fields:

- `name`
- `age`
- `id`

**Articles**

```http
GET /api/articles?fields=title,author
```

Example response:

```json
[
    {
        "title": "Introduction to Node.js",
        "author": "John Smith"
    }
]
```

Allowed article fields:

- `title`
- `author`
- `id`

Unknown fields, empty field lists and duplicate field names are rejected with `400 Bad Request`.

## Filtering for Bulk Operations

Collection-level PATCH and DELETE operations use query parameters to build MongoDB filters.

Only explicitly allowed fields are accepted. Filters use exact-match conditions.

**Users**

Allowed filter fields:

- `name`
- `age`

Example:

```http
PATCH /api/users?age=30
Content-Type: application/json

{
    "name": "John Smith"
}
```

This updates the `name` field of all users whose age equals `30`.

Example response:

```json
{
    "matchedCount": 2,
    "modifiedCount": 2
}
```

Bulk deletion example:

```http
DELETE /api/users?name=John
```

**Articles**

Allowed filter fields:

- `title`
- `author`

Example:

```http
PATCH /api/articles?author=John
Content-Type: application/json

{
    "author": "John Smith"
}
```

This updates the `author` field of all matching articles.

Bulk deletion example:

```http
DELETE /api/articles?author=John
```

Empty filters and unsupported query parameters are rejected.

## Input Validation

The application uses dedicated Express middleware to validate incoming request data before database operations.

Validation covers the following aspects:

- **Request body structure** – Ensures that request bodies are objects (or non-empty arrays for bulk creation) and rejects unsupported fields.
- **Required and optional fields** – POST requests require all document fields, while PATCH requests accept partial objects containing at least one supported field.
- **Data types and constraints** – Checks field types, non-empty strings, maximum string lengths, integer values and allowed numeric ranges.
- **Data normalization** – Trims leading and trailing whitespace from string fields before storing them.
- **Query validation** – Validates allowed filter fields and their values for collection-level PATCH and DELETE operations.
- **Projection validation** – Rejects unknown fields, duplicate field names and empty projection lists.

Invalid requests are rejected with `400 Bad Request` before reaching the database layer.

## CRUD Request Examples

The following examples use the JSON API endpoints. The same CRUD operations are available through the corresponding `/users` and `/articles` routes.

### Users

**Create one user**

```http
POST /api/users
Content-Type: application/json

{
    "name": "John",
    "age": 30
}
```

Example response (`201 Created`):

```json
{
    "id": "65f123456789abcdef123456",
    "name": "John",
    "age": 30
}
```

**Create multiple users**

```http
POST /api/users
Content-Type: application/json

[
    {
        "name": "John",
        "age": 30
    },
    {
        "name": "Jane",
        "age": 25
    }
]
```

Example response (`201 Created`):

```json
[
    {
        "id": "65f123456789abcdef123456",
        "name": "John",
        "age": 30
    },
    {
        "id": "65f123456789abcdef123457",
        "name": "Jane",
        "age": 25
    }
]
```

**Replace a user**

```http
PUT /api/users/65f123456789abcdef123456
Content-Type: application/json

{
    "name": "John Smith",
    "age": 31
}
```

The entire document is replaced.

**Update one user**

```http
PATCH /api/users/65f123456789abcdef123456
Content-Type: application/json

{
    "age": 32
}
```

Only the supplied field is updated.

**Update multiple users**

```http
PATCH /api/users?name=John
Content-Type: application/json

{
    "age": 35
}
```

**Delete one user**

```http
DELETE /api/users/65f123456789abcdef123456
```

**Delete multiple users**

```http
DELETE /api/users?age=30
```

### Articles

**Create one article**

```http
POST /api/articles
Content-Type: application/json

{
    "title": "Introduction to Node.js",
    "author": "John Smith"
}
```

Example response (`201 Created`):

```json
{
    "id": "65f123456789abcdef123458",
    "title": "Introduction to Node.js",
    "author": "John Smith"
}
```

**Create multiple articles**

```http
POST /api/articles
Content-Type: application/json

[
    {
        "title": "Introduction to Node.js",
        "author": "John Smith"
    },
    {
        "title": "Working with MongoDB",
        "author": "Jane Smith"
    }
]
```

**Replace an article**

```http
PUT /api/articles/65f123456789abcdef123458
Content-Type: application/json

{
    "title": "Advanced Node.js",
    "author": "John Smith"
}
```

**Update one article**

```http
PATCH /api/articles/65f123456789abcdef123458
Content-Type: application/json

{
    "title": "Advanced Node.js Concepts"
}
```

**Update multiple articles**

```http
PATCH /api/articles?author=John%20Smith
Content-Type: application/json

{
    "author": "John Brown"
}
```

**Delete one article**

```http
DELETE /api/articles/65f123456789abcdef123458
```

**Delete multiple articles**

```http
DELETE /api/articles?author=John%20Smith
```

### Response Status Codes

| Status                      | Description                                                                 |
| --------------------------- | --------------------------------------------------------------------------- |
| `200 OK`                    | Successful retrieval, replacement or update                                 |
| `201 Created`               | Document or documents successfully inserted                                 |
| `204 No Content`            | Successful deletion                                                         |
| `400 Bad Request`           | Invalid request body, query filter or projection                            |
| `401 Unauthorized`          | Authentication failure or protected route access denied                     |
| `404 Not Found`             | Requested document does not exist or no documents matched a deletion filter |
| `409 Conflict`              | Registration attempted with an existing email address                       |
| `500 Internal Server Error` | Unexpected application or database error                                    |

For bulk PATCH operations, the response contains `matchedCount` and `modifiedCount`.

For DELETE operations, the application returns `204 No Content` when at least one document is deleted. If no document is deleted, it returns `404 Not Found`.

## Authentication and Session Management

The application uses Passport.js with the LocalStrategy and session-based authentication.

Authentication credentials are stored in the MongoDB `Credentials` collection.

During registration:

1. The email address is normalized to lowercase.
2. The email format and password length are validated.
3. The application checks whether the email address is already registered.
4. A random salt is generated.
5. The password is hashed using Node.js `scrypt`.
6. The normalized email, salt and password hash are stored in MongoDB.

During login, Passport retrieves the corresponding credentials document and verifies the submitted password using the stored salt and hash.

The application serializes the authenticated user's identifier into the session and retrieves the corresponding user from MongoDB when deserializing the session.

The session cookie is configured with:

- `httpOnly: true`
- `secure: true` when `NODE_ENV` is `production`
- A maximum age of 30 days

The session secret is supplied through the `SESSION_SECRET` environment variable.

**Authentication routes**

| Method | Endpoint     | Description                                        |
| ------ | ------------ | -------------------------------------------------- |
| GET    | `/register`  | Displays the registration form                     |
| POST   | `/register`  | Creates a new account                              |
| GET    | `/login`     | Displays the login form                            |
| POST   | `/login`     | Authenticates a user                               |
| GET    | `/logout`    | Logs out the current user                          |
| GET    | `/protected` | Displays a protected page requiring authentication |

The `/protected` route uses Passport session authentication through the `authPassport` middleware.

## Error Handling

The application uses centralized Express error-handling middleware.

The error-handling functionality includes:

- A dedicated `404 Not Found` handler for unknown routes and missing resources.
- A global error handler for application and database errors.
- HTTP status codes associated with individual errors.
- JSON error responses for routes under `/api/`.
- Server-side logging of error details and stack traces for unexpected server errors.
- HTML error pages for non-API routes.

API error response example:

```json
{
    "error": "User not found"
}
```

Unexpected server errors return a generic `Internal Server Error` message to the client while detailed information is logged on the server.

Asynchronous errors occurring in Express route handlers are forwarded to the global error handler through Express 5's asynchronous error handling.

## Installation and Usage

**Requirements:**

- **Node.js** – v20.19.0 or later.
- **MongoDB Atlas** – A configured cluster and database user with read and write permissions.

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/13.homework-mongodb-crud
    ```

3. Install dependencies:

    ```bash
    npm install
    ```

4. Create a `.env` file based on `.env.example` and configure the MongoDB Atlas connection string, database name and session secret.

5. Make sure MongoDB Atlas is configured to allow connections from your IP address and that the database user has the required read and write permissions.

6. Add sample documents to the `Users` and `Articles` collections through MongoDB Atlas or another MongoDB client. Automatic data seeding is not implemented.

7. Start the development server:

    ```bash
    npm run dev
    ```

    Or start the server directly:

    ```bash
    npm start
    ```

## Remaining Limitations from Previous Implementation

The MongoDB CRUD functionality is implemented separately from the authentication and session-management components retained from the previous implementation.

The following limitations still apply to those components:

- **In-memory session storage** – The default session store provided by `express-session` is used. Sessions are not persisted across server restarts.
- **Simplified session security** – The session cookie uses the `httpOnly` option and enables `secure` in production mode. Explicit `sameSite` configuration and CSRF protection are not implemented.
- **GET-based logout** – Logout is performed through a GET route for simplicity and ease of browser-based navigation.
- **No automatic authentication-page redirects** – Login and registration pages remain accessible regardless of the current authentication state.

These limitations belong to the retained authentication and session-management functionality and are separate from the MongoDB CRUD implementation.
