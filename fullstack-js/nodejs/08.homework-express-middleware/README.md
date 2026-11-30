# Express Middleware

## Description

An educational REST API built with Express.js, demonstrating middleware integration for request logging, authentication, data validation, access control and resource existence checks.

The project includes separate routes for demonstrating strict authentication and article access control.

## Installation and Usage

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/08.homework-express-middleware
    ```

3. Install dependencies:

    ```bash
    npm install
    ```

4. Start the development server:

    ```bash
    npm run dev
    ```

    Or start the server directly:

    ```bash
    npm start
    ```

The server runs at `http://localhost:3000`.

## API Endpoints

| Method | Endpoint               | Description                                  |
| ------ | ---------------------- | -------------------------------------------- |
| GET    | `/`                    | Get the root route                           |
| GET    | `/users`               | Get all users                                |
| POST   | `/users`               | Create a user                                |
| GET    | `/users/:userId`       | Get a user by ID                             |
| PUT    | `/users/:userId`       | Update a user                                |
| DELETE | `/users/:userId`       | Delete a user                                |
| POST   | `/users/strict`        | Create a user with strict authentication     |
| GET    | `/articles`            | Get all articles                             |
| POST   | `/articles`            | Create an article                            |
| GET    | `/articles/:articleId` | Get an article by ID                         |
| PUT    | `/articles/:articleId` | Update an article                            |
| DELETE | `/articles/:articleId` | Delete an article                            |
| POST   | `/articles/strict`     | Create an article with strict access control |

## Middleware Features

- **Request Logging** – Logs request timestamps, HTTP methods, URLs, IP addresses, User-Agent headers, and request bodies for POST and PUT requests.
- **Demo Authentication** – Checks for the `Authorization` header and logs its presence without blocking requests.
- **Strict Authentication** – Validates the `Authorization: Basic <credentials>` format when enabled through the `x-require-auth` header.
- **Data Validation** – Validates user names and article titles, checks their maximum lengths, and trims whitespace.
- **Article Access Control** – Supports demo and strict modes, including an administrator role requirement for deleting articles.
- **Resource Existence Checks** – Verifies that users and articles exist before update and delete operations.
- **Error Handling** – Handles 404 errors and other application errors through centralized error-handling middleware.

Strict authentication and article access control can be demonstrated using the `/users/strict` and `/articles/strict` endpoints.

The authentication and access-control checks are simplified demonstrations and do not implement real credential verification.

## Testing

Run the automated tests with:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

## Technologies

- Node.js
- Express.js
- JavaScript (ES Modules)
