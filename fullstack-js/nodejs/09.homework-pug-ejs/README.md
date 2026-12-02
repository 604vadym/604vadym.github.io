# Pug and EJS Template Engines with Express

## Description

An Express.js application demonstrating the integration and use of two server-side template engines: **Pug** and **EJS**.

The project explores how to generate dynamic HTML pages using templates, pass data from Express controllers, and render different views depending on the requested resource.

- **Pug** – used to render user lists and individual user details.
- **EJS** – used to render article lists and individual article details.

Both template engines demonstrate dynamic content rendering, iteration over data collections, conditional rendering, and navigation between pages.

## Template Engines

### Pug – User Pages

Pug is configured as the default Express view engine.

Templates are located in `src/views/pug/`:

| Template          | Description                                        |
| ----------------- | -------------------------------------------------- |
| `users.pug`       | Renders a list of users as cards                   |
| `user-detail.pug` | Renders detailed information about a selected user |

The templates demonstrate Pug's indentation-based syntax, dynamic expressions, iteration with `each`, and conditional rendering with `if/else`.

### EJS – Article Pages

EJS is registered as an additional template engine using `ejs.renderFile`.

Templates are located in `src/views/ejs/`:

| Template             | Description                                           |
| -------------------- | ----------------------------------------------------- |
| `articles.ejs`       | Renders a list of articles as cards                   |
| `article-detail.ejs` | Renders detailed information about a selected article |

The templates demonstrate embedding JavaScript in HTML, outputting dynamic values with EJS tags, iterating with `forEach`, and using conditional statements.

## Conditional Rendering

The application selects the response format based on the request's `Accept` header:

| Accept Header      | Response                                      |
| ------------------ | --------------------------------------------- |
| `text/html`        | Renders the corresponding Pug or EJS template |
| `application/json` | Returns JSON                                  |
| No header          | Returns JSON by default                       |

This allows the same resource routes to serve both browser-friendly HTML pages and JSON responses.

## Installation and Usage

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/09.homework-pug-ejs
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

## Viewing HTML Pages

Open the following routes in a browser:

| URL                    | Template Engine | Description     |
| ---------------------- | --------------- | --------------- |
| `/users`               | Pug             | User list       |
| `/users/:userId`       | Pug             | User details    |
| `/articles`            | EJS             | Article list    |
| `/articles/:articleId` | EJS             | Article details |

The pages use shared CSS styles served from `src/public/css/styles.css`.

## API Compatibility

The original REST API functionality is preserved. Explicit JSON endpoints are also available:

- `/api/users`
- `/api/users/:userId`
- `/api/articles`
- `/api/articles/:articleId`

These endpoints always return JSON responses.

## Testing

Run the automated tests with:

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
