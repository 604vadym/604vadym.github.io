# Mongoose Integration with Express and MongoDB Atlas

## Description

An Express.js application demonstrating integration with MongoDB Atlas using Mongoose.

This project extends the previous MongoDB CRUD application by refactoring its database access layer from the official MongoDB Node.js Driver to Mongoose.

The implementation includes:

- **Mongoose Integration** – Connects to MongoDB Atlas using Mongoose and environment-based configuration.
- **Explicit Startup Lifecycle** – Connects to the database before loading the Express application and waits for the required `Credentials` model initialization before starting the HTTP server.
- **Mongoose Models and Schemas** – Defines schemas for the `Users`, `Articles` and `Credentials` collections, including field types, validation rules and indexing.
- **Centralized Data Access** – Uses a shared `Storage` class to perform database operations through Mongoose models.
- **Schema Validation** – Applies Mongoose validation to document creation, replacement and update operations.
- **Unique Email Index** – Declares a unique index on `Credentials.email` to prevent duplicate email addresses at the database level.
- **Document Normalization** – Maps MongoDB's internal `_id` field to the application-level `id` field and excludes Mongoose's `__v` version key from returned documents.
- **Existing CRUD Functionality** – Retains document creation, retrieval, replacement, partial updates and deletion operations.
- **Existing Query Functionality** – Retains field projections, cursor-based document streaming and aggregation-based statistics.
- **Authentication and Data Display** – Retains Passport LocalStrategy authentication, session management, server-rendered Pug/EJS pages and JSON API endpoints.

## Mongoose Integration

The application uses Mongoose to connect to MongoDB Atlas and interact with the database through Mongoose models instead of directly using the MongoDB Node.js Driver.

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

The `connectDB()` function in `src/db.js` establishes the Mongoose connection using `mongoose.connect()` and specifies the database name through the `dbName` option.

The Express server starts only after the database connection has been established successfully and the application modules have finished loading.

### Application and Database Startup

The application separates server lifecycle management from Express configuration:

- `src/server.js` is the application entry point. It loads environment variables, connects to MongoDB, imports the configured Express application, starts the HTTP server and handles graceful shutdown.
- `src/db.js` contains `connectDB()`, which establishes the Mongoose connection using `MONGODB_URI` and `DB_NAME`.
- `src/app.js` creates and configures the Express application. It registers middleware, Passport authentication, routes and error handlers, then exports the configured app without starting the HTTP server or opening the database connection.

The import of `app.js` in `server.js` is dynamic and occurs only after `connectDB()` has completed. This ordering is important because the application dependency graph imports `credentials.js`, which performs asynchronous model initialization at the top level. Loading the application before connecting to MongoDB would cause that initialization to wait for a database connection that had not yet been established.

After the dynamic import resolves, the required application modules have finished evaluating and the server can begin listening.

## Mongoose Models and Database Structure

The application uses three MongoDB collections:

| Collection    | Mongoose model | Description                       |
| ------------- | -------------- | --------------------------------- |
| `Users`       | `user`         | Stores user records               |
| `Articles`    | `article`      | Stores article records            |
| `Credentials` | `credential`   | Stores authentication credentials |

The collection names are explicitly specified when registering the models with `mongoose.model()`. This preserves the existing MongoDB collection names instead of relying on Mongoose's automatic collection name pluralization.

### Users Schema

Defined in `src/model/users.js`.

| Field  | Type   | Validation                                             |
| ------ | ------ | ------------------------------------------------------ |
| `name` | String | Required, trimmed, length between 1 and 100 characters |
| `age`  | Number | Required, integer between 0 and 120                    |

### Articles Schema

Defined in `src/model/articles.js`.

| Field    | Type   | Validation                                             |
| -------- | ------ | ------------------------------------------------------ |
| `title`  | String | Required, trimmed, length between 1 and 200 characters |
| `author` | String | Required, trimmed, length between 1 and 100 characters |

### Credentials Schema

Defined in `src/model/credentials.js`.

| Field          | Type   | Validation                                                                                                     |
| -------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| `email`        | String | Required, trimmed, converted to lowercase, maximum 254 characters, basic email format validation, unique index |
| `salt`         | String | Required, exactly 32 characters                                                                                |
| `passwordHash` | String | Required, exactly 128 characters                                                                               |

Passwords are hashed using Node.js `scrypt` with a randomly generated salt before being stored.

The salt and password hash are stored as hexadecimal strings. Their lengths correspond to the configured cryptographic parameters.

## Indexes

The `Credentials` schema declares a unique index on the `email` field:

```js
email: {
    type: String,
    required: true,
    trim: true,
    maxlength: 254,
    unique: true,
    // ...
}
```

The `unique: true` option declares a MongoDB unique index. It is not a Mongoose validator; uniqueness is enforced by MongoDB itself.

Mongoose automatically creates indexes declared in schemas when model initialization runs. Existing indexes are retained in MongoDB and do not need to be recreated on every application restart.

The unique index provides database-level protection against duplicate email addresses. The `Credentials` schema uses the `trim` and `lowercase` options to normalize email addresses before storage. Registration also trims and converts email addresses to lowercase before insertion.

If an email already exists, MongoDB rejects the insert with a duplicate key error, which the application handles by returning `409 Conflict`.

The `Credentials` model is explicitly initialized before the HTTP server starts. `CredentialsStorage` extends the shared `Storage` class and provides an `init()` method that calls the base class's `_initModel()` method. `_initModel()` awaits `Model.init()`, which ensures that indexes declared in the schema have been initialized.

The `credentials.js` module awaits `credentials.init()` at the top level. As a result, importing this module does not complete until Mongoose has finished initializing the Credentials model and its indexes. Since `server.js` connects to MongoDB before dynamically importing `app.js`, this initialization takes place after the database connection is ready and before the server begins listening.

If the `Credentials` collection already contains duplicate email values when the unique index is built, index initialization fails. This causes application startup to fail rather than allowing the server to start without the required uniqueness constraint.

## Storage Layer

The `Storage` class in `src/model/storage.js` provides a shared data access layer for all three models.

The Users and Articles modules each create a `Storage` instance using the model name, schema and explicit collection name. Credentials uses a specialized `CredentialsStorage` subclass because its model requires explicit asynchronous initialization before the application starts. The base class keeps the Mongoose model in the private `#Model` field; the subclass uses the narrow `_initModel()` method rather than receiving direct access to the model.

The class encapsulates the following operations:

| Storage method              | Mongoose operation    | Description                                           |
| --------------------------- | --------------------- | ----------------------------------------------------- |
| `getOneById()`              | `findById()`          | Retrieves one document by its ID                      |
| `getOneByProperty()`        | `findOne()`           | Retrieves one document by a specified property        |
| `getAll()`                  | `find()`              | Retrieves all documents, optionally with a projection |
| `getAllAndExecuteEach()`    | `find().cursor()`     | Processes documents sequentially using a query cursor |
| `getAllAggregateAverage()`  | `aggregate()`         | Calculates an average using an aggregation pipeline   |
| `getPropertyUniqueCount()`  | `aggregate()`         | Counts distinct non-null property values              |
| `getItemsCountByProperty()` | `aggregate()`         | Groups documents by a property and counts each group  |
| `insertOne()`               | `create()`            | Creates one document                                  |
| `insertMany()`              | `insertMany()`        | Inserts multiple documents                            |
| `replaceOne()`              | `findOneAndReplace()` | Replaces an existing document                         |
| `updateOne()`               | `findByIdAndUpdate()` | Partially updates one document                        |
| `updateMany()`              | `updateMany()`        | Partially updates matching documents                  |
| `deleteOne()`               | `findByIdAndDelete()` | Deletes one document                                  |
| `deleteMany()`              | `deleteMany()`        | Deletes matching documents                            |

### Document Validation

Mongoose schema validation is used together with the existing request validation middleware.

Document creation through `create()` and `insertMany()` applies schema validation automatically.

Partial updates use the `runValidators: true` option so that Mongoose validates the updated fields against the schema.

Full document replacement uses a `pre('findOneAndReplace')` query middleware. The middleware creates a Mongoose document from the replacement data and explicitly calls `validate()` before the replacement operation proceeds.

This ensures that replacement operations validate the complete resulting document rather than only the fields included in an update.

### Document Normalization

MongoDB automatically assigns an `_id` field to each document. Mongoose also adds a `__v` version key by default.

The Storage layer normalizes returned documents:

- MongoDB's `_id` is exposed through the public `id` field.
- The internal `_id` field is excluded from returned objects.
- The `__v` version key is excluded from returned objects.

This preserves the existing API response format.

Field projections use the public `id` name. The Storage layer translates it to MongoDB's `_id` field when constructing Mongoose queries.

### Storage Error Handling

The Storage layer handles Mongoose-specific errors and converts them into application-level errors:

- Mongoose `CastError` errors related to the `_id` field are converted into `InvalidIdError`.
- Mongoose `ValidationError` errors are converted into the application-level `ValidationError`.
- MongoDB duplicate key errors are converted into `DuplicateKeyError`.

The global error-handling middleware centrally maps both `InvalidIdError` and `ValidationError` to `400 Bad Request` without exposing Mongoose-specific error details.

A valid ObjectId that does not match an existing document is handled separately by the controllers and results in `404 Not Found`.

The registration controller handles `DuplicateKeyError` and returns `409 Conflict` when an email address already exists.

This keeps Mongoose-specific error handling inside the Storage layer while allowing controllers and middleware to work with application-level errors. Both API and HTML error handlers use the same centralized status code and error message mapping.

## Cursor-based Document Streaming

The existing stream endpoints have been retained and now use Mongoose query cursors.

The `getAllAndExecuteEach()` method creates a cursor using:

```js
Model.find({}, projection).cursor();
```

It iterates through the resulting `QueryCursor` using `for await...of`, converts each Mongoose document to a plain JavaScript object and passes it to the supplied asynchronous callback.

The cursor is closed in a `finally` block.

The stream controller in `src/controllers/utils/stream.js` writes documents to the HTTP response as a JSON array without accumulating the entire collection in an application-level array.

When `res.write()` returns `false`, the controller waits for the response's `drain` event before continuing.

### Stream Routes

| Method | HTML route         | JSON API route         | Description                      |
| ------ | ------------------ | ---------------------- | -------------------------------- |
| GET    | `/users/stream`    | `/api/users/stream`    | Streams users as a JSON array    |
| GET    | `/articles/stream` | `/api/articles/stream` | Streams articles as a JSON array |

Both route variants return `application/json` responses and support the existing `fields` projection parameter.

Example:

```http
GET /api/users/stream?fields=name,age
```

Allowed projection fields:

- Users: `id`, `name`, `age`.
- Articles: `id`, `title`, `author`.

Unknown fields, empty field lists and duplicate field names are rejected with `400 Bad Request`.

## Existing Data Display and API Routes

The Mongoose refactoring preserves the existing data retrieval routes.

| Method | HTML route             | JSON API route             | Description                     |
| ------ | ---------------------- | -------------------------- | ------------------------------- |
| GET    | `/users`               | `/api/users`               | Retrieves and displays users    |
| GET    | `/users/:userId`       | `/api/users/:userId`       | Retrieves one user              |
| GET    | `/articles`            | `/api/articles`            | Retrieves and displays articles |
| GET    | `/articles/:articleId` | `/api/articles/:articleId` | Retrieves one article           |

The HTML routes use the existing Pug and EJS templates. The `/api` routes return JSON responses.

The existing CRUD endpoints and statistics routes are also retained.

## Aggregation and Statistics

The application continues to use MongoDB aggregation pipelines through Mongoose's `Model.aggregate()` method.

The aggregation operations calculate:

- Average user age.
- User counts grouped by age.
- Unique article author count.
- Article counts grouped by author.

These operations execute in MongoDB rather than retrieving all source documents into the Node.js application for calculation.

The existing statistics endpoints remain available:

| Method | Route                                      | Description                                    |
| ------ | ------------------------------------------ | ---------------------------------------------- |
| GET    | `/users/stats/age-average`                 | Calculates average user age                    |
| GET    | `/users/stats/users-count-by-age`          | Groups users by age and counts documents       |
| GET    | `/articles/stats/authors-unique-count`     | Counts unique article authors                  |
| GET    | `/articles/stats/articles-count-by-author` | Groups articles by author and counts documents |

The corresponding JSON API routes are available under the `/api` prefix.

## Testing the Mongoose Integration

The application does not automatically seed the `Users` or `Articles` collections. Add test documents through MongoDB Atlas or another MongoDB client before testing data retrieval, streaming and statistics endpoints.

The following examples use the JSON API and can be tested with Postman.

### Users

**Retrieve all users:**

```http
GET http://localhost:3000/api/users
```

**Retrieve selected fields:**

```http
GET http://localhost:3000/api/users?fields=id,name
```

**Retrieve one user:**

```http
GET http://localhost:3000/api/users/{userId}
```

**Create a user:**

```http
POST http://localhost:3000/api/users
Content-Type: application/json

{
    "name": "Alex",
    "age": 30
}
```

**Replace a user:**

```http
PUT http://localhost:3000/api/users/{userId}
Content-Type: application/json

{
    "name": "Alex Smith",
    "age": 31
}
```

**Partially update a user:**

```http
PATCH http://localhost:3000/api/users/{userId}
Content-Type: application/json

{
    "age": 32
}
```

**Update multiple users matching a filter:**

```http
PATCH http://localhost:3000/api/users?age=30
Content-Type: application/json

{
    "age": 31
}
```

**Delete a user:**

```http
DELETE http://localhost:3000/api/users/{userId}
```

**Delete multiple users matching a filter:**

```http
DELETE http://localhost:3000/api/users?age=31
```

### Articles

The Articles API supports the same CRUD operations:

```http
GET    http://localhost:3000/api/articles
GET    http://localhost:3000/api/articles?fields=id,title
GET    http://localhost:3000/api/articles/{articleId}
POST   http://localhost:3000/api/articles
PUT    http://localhost:3000/api/articles/{articleId}
PATCH  http://localhost:3000/api/articles/{articleId}
DELETE http://localhost:3000/api/articles/{articleId}
```

Example request body for creating an article:

```json
{
    "title": "Learning Mongoose",
    "author": "Alex"
}
```

**Update multiple articles matching a filter:**

Bulk update and delete operations support exact-match filters using the title and author fields.

```http
PATCH http://localhost:3000/api/articles?author=Alex
Content-Type: application/json

{
    "author": "Alex Smith"
}
```

**Delete multiple articles matching a filter:**

```http
DELETE http://localhost:3000/api/articles?author=Alex
```

### Additional Checks

The following endpoints can be used to test query and aggregation functionality:

```http
GET http://localhost:3000/api/users/stream?fields=name,age
GET http://localhost:3000/api/articles/stream?fields=title,author

GET http://localhost:3000/api/users/stats/age-average
GET http://localhost:3000/api/users/stats/users-count-by-age

GET http://localhost:3000/api/articles/stats/authors-unique-count
GET http://localhost:3000/api/articles/stats/articles-count-by-author
```

### Error Handling

The following requests demonstrate the distinction between invalid document IDs and documents that do not exist:

- `GET /api/users/not-an-object-id` returns `400 Bad Request` because the ID cannot be converted to a MongoDB ObjectId.
- `GET /api/users/{valid-but-nonexistent-id}` returns `404 Not Found` when the ID is valid but no matching document exists.

Registration can also be tested by attempting to create two accounts with the same email address. The second attempt returns `409 Conflict` because of the unique email index.

The project does not define an automated test suite. Functionality is verified manually using browser requests and Postman.

## Installation and Usage

**Requirements:**

- Node.js v20.19.0 or later.
- MongoDB Atlas cluster.
- A MongoDB Atlas database user with read/write permissions and permission to create indexes.

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/16.homework-mongoose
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

## Project Scope and Limitations

This refactoring focuses on integrating Mongoose into the existing application. It does not aim to redesign or extend the functionality of the previous implementation.

- **No automated test suite** – Functionality is verified manually using browser requests and Postman.
- **No automatic data seeding** – The application does not populate the `Users` and `Articles` collections with sample documents.

Existing limitations in authentication, session management and HTML interfaces remain unchanged and are outside the scope of this Mongoose project.
