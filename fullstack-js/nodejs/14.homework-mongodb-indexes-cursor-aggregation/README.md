# MongoDB Cursors, Indexes and Aggregation with Express

## Description

An Express.js application demonstrating integration with MongoDB Atlas using the official MongoDB Node.js Driver.

This project extends the previous MongoDB CRUD application with cursor-based document processing, a unique index and aggregation queries for collecting statistics from the `Users` and `Articles` collections.

The implementation includes:

- **MongoDB Integration** – Connects to MongoDB Atlas using environment-based configuration and the official MongoDB Node.js Driver.
- **Cursor-based Retrieval** – Iterates through collection documents using MongoDB cursors and streams the results to the HTTP response without first loading the entire collection into an application-level array.
- **Backpressure Handling** – Waits for the response stream's `drain` event when the writable buffer is full.
- **Unique Index** – Creates a unique ascending index on `Credentials.email` to prevent duplicate email addresses at the database level.
- **Aggregation** – Uses `$group`, `$avg` and `$count` to calculate average user age and document counts grouped by age or author.
- **Distinct Values** – Uses MongoDB's `distinct()` operation to count unique article authors.
- **Existing CRUD Functionality** – Retains the document creation, retrieval, replacement, update and deletion operations from the previous implementation.
- **Authentication and Data Display** – Retains Passport LocalStrategy authentication, session management, server-rendered Pug/EJS pages and JSON API endpoints.

## MongoDB Atlas Integration

The application uses the official `mongodb` Node.js Driver to connect to MongoDB Atlas.

The database connection is configured through environment variables.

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

The `.env` file is excluded from version control through `.gitignore`. The `dotenv/config` module loads environment variables when the application starts.

The `connectDB()` function in `src/db.js` establishes the MongoDB connection and returns the database instance. The database instance is cached and reused by subsequent database operations. The Express server starts only after the database connection has been established successfully.

The MongoDB Atlas database user must have permissions to read and write documents in the configured database and to create indexes.

## Database Structure

The application uses three MongoDB collections:

| Collection    | Description                       | Document fields                 |
| ------------- | --------------------------------- | ------------------------------- |
| `Users`       | Stores user records               | `name`, `age`                   |
| `Articles`    | Stores article records            | `title`, `author`               |
| `Credentials` | Stores authentication credentials | `email`, `salt`, `passwordHash` |

MongoDB automatically creates an `_id` field and the corresponding `_id` index for each collection. The Storage layer maps MongoDB's `_id` to the application-level `id` field in returned documents.

The application validates incoming user and article data:

**Users**

- `name` must be a non-empty string with a maximum length of 100 characters.
- `age` must be an integer between 0 and 120.

**Articles**

- `title` must be a non-empty string with a maximum length of 200 characters.
- `author` must be a non-empty string with a maximum length of 100 characters.

**Credentials**

- Email addresses are trimmed, converted to lowercase and checked for basic format validity.
- Passwords must contain between 7 and 128 characters during registration.
- Passwords are hashed using Node.js `scrypt` with a randomly generated salt before being stored.

## Indexes

The application creates a unique ascending index on the `email` field of the `Credentials` collection:

```js
{
    email: 1;
}
```

The index is created by `credentials.makeUnique("email")` in `src/model/credentials.js`. Because the model uses top-level `await`, index creation completes during module initialization, before the Express server starts accepting requests.

The unique constraint provides database-level protection against duplicate email values. Registration also normalizes email addresses to lowercase before insertion. If an email already exists, MongoDB rejects the insert and the application returns `409 Conflict`.

The index is created automatically when the application starts. Repeated creation with the same key and options reuses the existing index. If the collection already contains duplicate values for the indexed field, MongoDB cannot create the unique index and application startup fails.

No additional indexes are created for `Users.age` or `Articles.author` in this implementation. The unique email index is intended to enforce data integrity; it should not be interpreted as an index that accelerates the statistics endpoints.

## Cursor-based Document Streaming

The `Storage` class provides `getAllAndExecuteEach()` for processing documents one at a time.

The method:

1. Creates a MongoDB cursor using `collection.find()` and the requested projection.
2. Iterates over the cursor with `for await...of`.
3. Normalizes each document and passes it to the supplied asynchronous callback.
4. Awaits the callback before requesting further application-level processing.
5. Closes the cursor in a `finally` block.

The stream controller in `src/controllers/utils/stream.js` writes the documents to the HTTP response as a JSON array. It keeps only the pending document needed to decide where to place the commas, rather than accumulating all retrieved documents in an array.

When `res.write()` returns `false`, the controller waits for the response's `drain` event before continuing. This applies backpressure and prevents the application from continuing to write while the response buffer is full.

The ordinary collection retrieval endpoints still use `getAll()` and `toArray()`. Cursor-based processing is provided by the dedicated `/stream` endpoints.

### Stream routes

| Method | HTML route         | JSON API route         | Description                      |
| ------ | ------------------ | ---------------------- | -------------------------------- |
| GET    | `/users/stream`    | `/api/users/stream`    | Streams users as a JSON array    |
| GET    | `/articles/stream` | `/api/articles/stream` | Streams articles as a JSON array |

Both route variants return `application/json` responses. They support the same `fields` projection parameter as the regular collection retrieval routes.

**Example – stream users**

```http
GET /api/users/stream
```

Example response:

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

**Example – stream selected fields**

```http
GET /api/articles/stream?fields=title,author
```

Example response:

```json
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

Allowed projection fields:

- Users: `id`, `name`, `age`.
- Articles: `id`, `title`, `author`.

Unknown fields, empty field lists and duplicate field names are rejected with `400 Bad Request`.

An empty collection produces an empty JSON array (`[]`). The stream endpoints do not support pagination or custom filters.

## Aggregation and Statistics

The application uses aggregation pipelines to calculate statistics directly in MongoDB. This avoids retrieving every source document into the Node.js application merely to calculate the requested values.

### Average user age

| Method | Route                          | Description                          |
| ------ | ------------------------------ | ------------------------------------ |
| GET    | `/users/stats/age-average`     | Returns the average age of all users |
| GET    | `/api/users/stats/age-average` | JSON API equivalent                  |

The Storage method `getAllAggregateAverage("age")` uses a `$group` stage with `_id: null` to group all documents together and `$avg` to calculate the average age. The controller rounds the result to one decimal place.

Example request:

```http
GET /api/users/stats/age-average
```

Example response:

```json
{
    "ageAverage": 27.5
}
```

If the collection is empty, the endpoint returns:

```json
{
    "ageAverage": null
}
```

### User count grouped by age

| Method | Route                                 | Description                              |
| ------ | ------------------------------------- | ---------------------------------------- |
| GET    | `/users/stats/users-count-by-age`     | Returns the number of users for each age |
| GET    | `/api/users/stats/users-count-by-age` | JSON API equivalent                      |

The `getItemsCountByProperty("age")` method groups users by `age` and uses the `$count` accumulator to count documents in each group. Results are sorted by count in descending order.

Example request:

```http
GET /api/users/stats/users-count-by-age
```

Example response:

```json
[{ "30": 3 }, { "25": 2 }, { "40": 1 }]
```

Groups whose `_id` is `null` (including documents where the grouped field is missing) are excluded from the returned result.

### Unique article authors count

| Method | Route                                      | Description                                  |
| ------ | ------------------------------------------ | -------------------------------------------- |
| GET    | `/articles/stats/authors-unique-count`     | Returns the number of unique article authors |
| GET    | `/api/articles/stats/authors-unique-count` | JSON API equivalent                          |

This endpoint uses the collection's `distinct("author")` operation to retrieve unique author values and returns the number of values. It is a distinct query, not an aggregation pipeline. The driver returns the distinct values to the application, where the array length is calculated, so memory usage grows with the number of unique authors.

Example request:

```http
GET /api/articles/stats/authors-unique-count
```

Example response:

```json
{
    "authorUniqueCount": 4
}
```

An empty collection produces `0`. If documents contain a missing or `null` `author` field, `distinct()` can include that value in its result; the endpoint does not explicitly filter it out.

### Article count grouped by author

| Method | Route                                          | Description                                    |
| ------ | ---------------------------------------------- | ---------------------------------------------- |
| GET    | `/articles/stats/articles-count-by-author`     | Returns the number of articles for each author |
| GET    | `/api/articles/stats/articles-count-by-author` | JSON API equivalent                            |

The `getItemsCountByProperty("author")` method groups articles by `author` and uses the `$count` accumulator. Results are sorted by count in descending order.

Example request:

```http
GET /api/articles/stats/articles-count-by-author
```

Example response:

```json
[{ "John Smith": 3 }, { "Jane Smith": 2 }, { "Alex Brown": 1 }]
```

Groups whose `_id` is `null` (including documents where the grouped field is missing) are excluded from the returned result.

## Testing the New Functionality

The application does not automatically seed the `Users` or `Articles` collections. Add test documents through MongoDB Atlas or another MongoDB client before testing the stream and statistics endpoints.

For example, insert the following documents into `Users`:

```json
[
    { "name": "John", "age": 30 },
    { "name": "Jane", "age": 25 },
    { "name": "Alex", "age": 30 }
]
```

Then request:

```http
GET /api/users/stream
GET /api/users/stream?fields=name,age
GET /api/users/stats/age-average
GET /api/users/stats/users-count-by-age
```

For these sample users, the expected statistics are:

```json
{
    "ageAverage": 28.3
}
```

```json
[{ "30": 2 }, { "25": 1 }]
```

Insert the following documents into `Articles`:

```json
[
    { "title": "Introduction to Node.js", "author": "John Smith" },
    { "title": "Working with MongoDB", "author": "John Smith" },
    { "title": "Express Basics", "author": "Jane Smith" }
]
```

Then request:

```http
GET /api/articles/stream
GET /api/articles/stream?fields=title,author
GET /api/articles/stats/authors-unique-count
GET /api/articles/stats/articles-count-by-author
```

Expected statistics:

```json
{
    "authorUniqueCount": 2
}
```

```json
[{ "John Smith": 2 }, { "Jane Smith": 1 }]
```

The same GET endpoints are available without the `/api` prefix. They can be tested in a browser or with Postman; the `/api` routes always return JSON.

## Installation and Usage

**Requirements:**

- Node.js v20.19.0 or later.
- MongoDB Atlas cluster and a database user with read/write permissions and permission to create indexes.

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/14.homework-mongodb-indexes-cursor-aggregation
    ```

3. Install dependencies:

    ```bash
    npm install
    ```

4. Create a `.env` file based on `.env.example` and configure `MONGODB_URI`, `DB_NAME` and `SESSION_SECRET`.

5. Make sure MongoDB Atlas allows connections from your IP address and that the database user has the required permissions.

6. Add sample documents to the `Users` and `Articles` collections through MongoDB Atlas or another MongoDB client.

7. Start the development server:

    ```bash
    npm run dev
    ```

    Or start the server directly:

    ```bash
    npm start
    ```

The server listens on port `3000`.

## Remaining Limitations from Previous Implementations

The following limitations are retained from earlier assignments or intentionally remain outside the scope of this implementation:

- **No automatic data seeding** – The application does not populate the `Users` and `Articles` collections with sample documents. They must be populated manually through MongoDB Atlas or another MongoDB client.
- **No read-time document validation** – Documents retrieved from MongoDB are assumed to have the expected structure. Application-level validation is applied to incoming requests, but documents inserted or modified externally are not validated when read.
- **Exact-match filters for bulk operations** – Collection-level PATCH and DELETE operations use exact-match filters on explicitly allowed fields.
- **Limited HTML interface** – The HTML interface supports document retrieval and display. CRUD mutations and the new stream/statistics endpoints are available through HTTP requests; the UI does not provide dedicated controls for all of these operations.
- **No pagination or custom filtering for stream/statistics routes** – The stream endpoints iterate through the full collection, and the statistics endpoints calculate results over the full collection. No query parameters are provided to restrict these operations. The grouped aggregation results and the values returned by `distinct()` are materialized in application memory.
- **Default cursor batch size** – The stream implementation relies on the MongoDB driver cursor defaults and does not configure a custom `batchSize`.
- **No automated test suite** – The project does not define an automated test script; the new routes are verified manually using browser requests and Postman.
- **Limited stream lifecycle handling** – Client disconnection is handled while the controller is waiting for the response's `drain` event. If an error occurs after streaming has begun, a regular JSON error response cannot be sent; the response connection is destroyed instead.
- **No dedicated indexes for statistics fields** – Apart from MongoDB's default `_id` indexes and the unique `Credentials.email` index, no indexes are created for the fields used by the statistics queries.
- **Demonstration-only authorization** – The `demoAuth`, `strictAuth` and `demoArticleAccess` middleware do not implement complete authentication and authorization. The Basic Authentication checks inspect header format and role text but do not decode and verify credentials. The Passport login flow authenticates users, but resource-level permissions and role-based access control are not implemented. These mechanisms are not suitable for production use.
- **In-memory session storage** – The default session store provided by `express-session` is used. Sessions are not persisted across server restarts.
- **Simplified session security** – The session cookie uses `httpOnly` and enables `secure` in production mode. Explicit `sameSite` configuration and CSRF protection are not implemented.
- **GET-based logout** – Logout is performed through a GET route for simplicity and browser-based navigation.
- **No automatic authentication-page redirects** – Login and registration pages remain accessible regardless of the current authentication state.

These limitations are separate from the cursor, index and aggregation functionality demonstrated by this assignment.
