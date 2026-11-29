# Express REST API

## Description

A REST API server built with **Node.js** and **Express.js** for managing users and articles.

The application provides CRUD operations (Create, Read, Update, Delete) for two resource collections: `users` and `articles`.

The project uses a modular architecture that separates routing, request handling, data management and initial data.

### Features

- RESTful API with Express.js.
- CRUD operations for users and articles.
- Modular application structure with separate routes, controllers, and models.
- Shared `Storage` class for managing collections using JavaScript `Map`.
- Input validation for creating and updating resources.
- Automatic generation of resource IDs.
- Initial data for both collections.
- Centralised handling of unknown routes and unexpected server errors.
- JSON request body parsing and URL-encoded form data support.

## Installation and Usage

### Requirements

- Node.js
- npm

### Installation

Clone the repository and navigate to the project directory:

```bash
git clone https://github.com/604vadym/604vadym.github.io.git
cd 604vadym.github.io/fullstack-js/nodejs/07.homework-express-rest-api
```

Install dependencies:

```bash
npm install
```

### Running the Server

Start the server:

```bash
npm start
```

For development with automatic server restarts:

```bash
npm run dev
```

The server listens on port `3000`.

API base URL:

```text
http://localhost:3000
```

### Testing

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate test coverage:

```bash
npm run test:coverage
```

## API Routes

All API routes use the `http://localhost:3000` base URL.

### Root

| Method | Endpoint | Description                   |
| ------ | -------- | ----------------------------- |
| GET    | `/`      | Returns a root route message. |

**Response:**

```text
Get root route
```

Status: `200 OK`

### Users

The `/users` endpoints provide CRUD operations for user resources.

Each user contains:

- `id` — automatically generated unique identifier.
- `name` — non-empty string representing the user's name.

| Method | Endpoint         | Description                       |
| ------ | ---------------- | --------------------------------- |
| GET    | `/users`         | Returns all users.                |
| POST   | `/users`         | Creates a new user.               |
| GET    | `/users/:userId` | Returns a user by ID.             |
| PUT    | `/users/:userId` | Replaces an existing user's data. |
| DELETE | `/users/:userId` | Deletes a user by ID.             |

#### GET /users

Returns an array of all users.

**Example response:**

```json
[
    {
        "id": "1",
        "name": "John"
    },
    {
        "id": "2",
        "name": "Jack"
    },
    {
        "id": "3",
        "name": "Alice"
    }
]
```

Status: `200 OK`

#### POST /users

Creates a new user.

**Request body:**

```json
{
    "name": "Michael"
}
```

The `name` field is required and must be a non-empty string.

**Example response:**

```json
{
    "id": "1730000000000",
    "name": "Michael"
}
```

Status codes:

- `201 Created` — user successfully created.
- `400 Bad Request` — invalid or missing `name` field.

#### GET /users/:userId

Returns a user with the specified ID.

**Example response:**

```json
{
    "id": "1",
    "name": "John"
}
```

Status codes:

- `200 OK` — user found.
- `404 Not Found` — user does not exist.

#### PUT /users/:userId

Replaces the data of an existing user.

**Request body:**

```json
{
    "name": "Updated Name"
}
```

The `name` field is required and must be a non-empty string.

**Example response:**

```json
{
    "id": "1",
    "name": "Updated Name"
}
```

Status codes:

- `200 OK` — user successfully updated.
- `400 Bad Request` — invalid or missing `name` field.
- `404 Not Found` — user does not exist.

#### DELETE /users/:userId

Deletes a user with the specified ID.

Response: Empty body.

Status codes:

- `204 No Content` — user successfully deleted.
- `404 Not Found` — user does not exist.

### Articles

The `/articles` endpoints provide CRUD operations for article resources.

Each article contains:

- `id` — automatically generated unique identifier.
- `title` — non-empty string representing the article title.

| Method | Endpoint               | Description                          |
| ------ | ---------------------- | ------------------------------------ |
| GET    | `/articles`            | Returns all articles.                |
| POST   | `/articles`            | Creates a new article.               |
| GET    | `/articles/:articleId` | Returns an article by ID.            |
| PUT    | `/articles/:articleId` | Replaces an existing article's data. |
| DELETE | `/articles/:articleId` | Deletes an article by ID.            |

#### GET /articles

Returns an array of all articles.

**Example response:**

```json
[
    {
        "id": "1",
        "title": "Article 1"
    },
    {
        "id": "2",
        "title": "Article 2"
    },
    {
        "id": "3",
        "title": "Article 3"
    }
]
```

Status: `200 OK`

#### POST /articles

Creates a new article.

**Request body:**

```json
{
    "title": "New Article"
}
```

The `title` field is required and must be a non-empty string.

**Example response:**

```json
{
    "id": "1730000000000",
    "title": "New Article"
}
```

Status codes:

- `201 Created` — article successfully created.
- `400 Bad Request` — invalid or missing `title` field.

#### GET /articles/:articleId

Returns an article with the specified ID.

**Example response:**

```json
{
    "id": "1",
    "title": "Article 1"
}
```

Status codes:

- `200 OK` — article found.
- `404 Not Found` — article does not exist.

#### PUT /articles/:articleId

Replaces the data of an existing article.

**Request body:**

```json
{
    "title": "Updated Article"
}
```

The `title` field is required and must be a non-empty string.

**Example response:**

```json
{
    "id": "1",
    "title": "Updated Article"
}
```

Status codes:

- `200 OK` — article successfully updated.
- `400 Bad Request` — invalid or missing `title` field.
- `404 Not Found` — article does not exist.

#### DELETE /articles/:articleId

Deletes an article with the specified ID.

Response: Empty body.

Status codes:

- `204 No Content` — article successfully deleted.
- `404 Not Found` — article does not exist.

## Error Handling

The application implements two levels of error handling.

### Route-level errors

Individual controllers handle resource-related errors:

- `400 Bad Request` — invalid request data.
- `404 Not Found` — requested resource does not exist.

Error responses are returned as plain text.

**Example:**

```text
Bad Request
```

or

```text
Not Found
```

### Global error handling

Two middleware functions handle errors at the application level:

- Unknown routes return `404 Not Found`.
- Unexpected server errors return `500 Internal Server Error`.

The global error handler logs the error stack to the console and returns a generic error message to the client.

## Project Structure

```text
07.homework-express-rest-api/
├── src/
│   ├── controllers/
│   │   ├── articles.mjs
│   │   ├── root.mjs
│   │   └── users.mjs
│   ├── data/
│   │   ├── articles.mjs
│   │   └── users.mjs
│   ├── model/
│   │   ├── articles.mjs
│   │   ├── storage.mjs
│   │   └── users.mjs
│   ├── routes/
│   │   ├── articles.mjs
│   │   ├── index.mjs
│   │   ├── root.mjs
│   │   └── users.mjs
│   ├── __test__/
│   │   └── task1.test.js
│   ├── ASSIGNMENT.md
│   └── server.mjs
├── package.json
├── vitest.config.js
└── vitest.setup.js
```

## Data Storage

The application uses JavaScript `Map` objects for storing users and articles.

Initial data is loaded when the application starts. New resources and modifications are stored in memory.

The data is not persisted between server restarts.

## Technologies

- Node.js
- Express.js
- JavaScript (ES Modules)
