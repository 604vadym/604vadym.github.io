# Passport.js Authentication and Session Management

## Description

An Express.js application demonstrating user registration, session-based authentication with Passport.js, local authentication strategies and protected routes.

The project covers three main features:

- **User Registration** – Allows users to create accounts using an email address and password. User credentials are stored in an in-memory storage implementation.
- **Passport.js Authentication** – Uses Passport.js with the LocalStrategy to authenticate users against stored credentials.
- **Session Management** – Uses `express-session` and Passport session support to maintain authenticated user sessions across HTTP requests.

The application also preserves previously implemented functionality, including static file serving, cookie-based theme preferences, user and article management, HTML rendering with Pug and EJS, JSON API endpoints and additional middleware demonstrations.

## Educational Scope and Limitations

This project is an educational implementation focused on demonstrating Passport.js authentication, local authentication strategies and session management.

Several aspects are intentionally simplified to keep the implementation within the scope of the assignment, avoid unnecessary complexity and make the functionality easy to test manually.

In particular:

- **In-memory credential storage** – User credentials are stored in an in-memory `Map`. All registered accounts are lost when the server restarts.
- **Authentication-state redirects** – Login, registration, and logout pages do not implement automatic redirects based on the user's authentication state. This affects UI navigation only; protected routes retain their authentication checks.
- **Plain-text passwords** – Passwords are stored without hashing for demonstration purposes. This is not suitable for real applications.
- **Minimal input validation** – Registration and login perform basic checks for required fields and minimum password length. Full email validation and password-strength requirements are not implemented.
- **Hardcoded session secret** – A fixed session secret is used for demonstration purposes instead of environment-based configuration.
- **Default session storage** – The default in-memory session store provided by `express-session` is used. Sessions are not persisted across server restarts.
- **Simplified session security** – The session cookie uses the `httpOnly` option and enables `secure` in production mode. Additional security mechanisms, such as CSRF protection and explicit `sameSite` configuration, are not implemented.
- **Demonstration-only access middleware** – The additional Basic authorization and article access-control middleware perform limited header and role checks. They do not decode or verify actual Basic Authentication credentials.
- **Unescaped error messages** – Error messages are displayed in HTML responses without filtering or HTML escaping. This is an intentional simplification for the educational project and is not suitable for production use.
- **GET-based logout** – Logout is performed through a GET route for simplicity and ease of navigation in this educational project.

These choices are deliberate and should not be interpreted as production-ready security or application architecture.

## Passport.js Authentication

The application uses Passport.js with the `passport-local` strategy to implement local authentication based on email and password.

### User Registration

| Method | Endpoint    | Description                                           |
| ------ | ----------- | ----------------------------------------------------- |
| GET    | `/register` | Displays the registration form                        |
| POST   | `/register` | Validates registration data and creates a new account |

The registration handler checks that both email and password are provided and that the password contains at least seven characters.

Before creating an account, the application checks whether a user with the submitted email already exists.

Email addresses are trimmed and converted to lowercase before being stored. This ensures consistent email representation and prevents duplicate accounts caused by differences in letter casing or surrounding whitespace.

If the email is already registered, the server returns `409 Conflict`.

Successfully registered credentials are stored in an in-memory `Map` through the `StorageCredentials` model.

Password hashing is intentionally omitted for simplicity in this educational project.

Registration does not automatically authenticate the user. After successful registration, the application provides a link to the login page.

### Login

| Method | Endpoint | Description                                         |
| ------ | -------- | --------------------------------------------------- |
| GET    | `/login` | Displays the login form                             |
| POST   | `/login` | Authenticates the user using Passport LocalStrategy |

The login handler performs basic input validation and delegates credential verification to Passport.js.

The LocalStrategy:

- Uses the `email` field as the authentication identifier.
- Retrieves the corresponding user from the credential storage.
- Compares the submitted password with the stored password.
- Rejects authentication if the credentials are invalid.
- Returns the authenticated user's ID and email when verification succeeds.
- Normalizes the submitted email address by trimming whitespace and converting it to lowercase before looking up the account.

After successful authentication, `req.logIn()` establishes the Passport session.

The application displays a login confirmation page with navigation to the protected area.

Invalid credentials result in `401 Unauthorized`.

### Session Management

The application uses `express-session` together with Passport session middleware.

The session configuration includes:

- `httpOnly: true` – Prevents client-side JavaScript from accessing the session cookie.
- `secure` – Enabled when `NODE_ENV` is set to `production`.
- `resave: false` – Prevents unnecessary session saves.
- `saveUninitialized: false` – Prevents saving uninitialized sessions.
- `maxAge` – Sets the session cookie lifetime to 30 days.

Passport serializes the authenticated user's ID into the session and restores the corresponding user through `deserializeUser()` on subsequent requests.

The authenticated user is available through `req.user`.

### Protected Route

| Method | Endpoint     | Description                                                      |
| ------ | ------------ | ---------------------------------------------------------------- |
| GET    | `/protected` | Displays a protected page accessible only to authenticated users |

The `authPassport` middleware:

- Checks the authentication state using `req.isAuthenticated()`.
- Returns `401 Unauthorized` if the user is not authenticated.
- Allows the request to continue when an authenticated session exists.

The protected page displays the email address of the authenticated user.

### Logout

| Method | Endpoint  | Description                             |
| ------ | --------- | --------------------------------------- |
| GET    | `/logout` | Ends the authenticated Passport session |

The logout handler uses Passport's `req.logout()` method to remove the authenticated user from the session.

After successful logout, the application displays a confirmation page and provides navigation back to the login page.

GET is intentionally used instead of POST for simplicity and ease of navigation in this educational project.

## Static Files and Theme Preferences

The application retains static file serving and cookie-based theme preferences from the previous implementation.

### Static Files

Express static middleware serves public assets from `src/public/`.

- `src/public/favicon.ico` – Website favicon.
- `src/public/css/styles.css` – Shared stylesheet.

Static files are accessible through their corresponding URLs:

- `/favicon.ico`
- `/css/styles.css`

### Cookies and Theme Preferences

The project uses `cookie-parser` to read cookies from incoming requests and Express's `res.cookie()` method to create them.

| Method | Endpoint       | Description                                            |
| ------ | -------------- | ------------------------------------------------------ |
| GET    | `/theme`       | Displays the current theme and available theme options |
| GET    | `/theme/dark`  | Saves the dark theme preference                        |
| GET    | `/theme/light` | Saves the light theme preference                       |

The selected theme is stored in a `theme` cookie with a lifetime of 30 days.

The shared `getTheme()` helper validates the cookie value against the supported themes (`light` and `dark`). If the cookie is missing or contains an unsupported value, the light theme is used by default.

The selected theme is applied to the HTML pages generated by the application.

## Additional API Functionality

The application also retains user and article management functionality.

### HTML Pages

User pages are rendered using Pug, while article pages use EJS.

| Method | Endpoint               | Description               |
| ------ | ---------------------- | ------------------------- |
| GET    | `/`                    | Displays the home page    |
| GET    | `/users`               | Displays the user list    |
| GET    | `/users/:userId`       | Displays user details     |
| GET    | `/articles`            | Displays the article list |
| GET    | `/articles/:articleId` | Displays article details  |

The `/users` and `/articles` routes support content negotiation through the `Accept` request header:

- `text/html` – Renders the corresponding Pug or EJS template.
- Other values – Returns JSON responses.

The HTML pages display the selected theme and provide navigation to the available application sections.

### JSON API

Dedicated API routes return JSON responses.

**Users API**

| Method | Endpoint             | Description      |
| ------ | -------------------- | ---------------- |
| GET    | `/api/users`         | Get all users    |
| POST   | `/api/users`         | Create a user    |
| GET    | `/api/users/:userId` | Get a user by ID |
| PUT    | `/api/users/:userId` | Update a user    |
| DELETE | `/api/users/:userId` | Delete a user    |

**Articles API**

| Method | Endpoint                   | Description          |
| ------ | -------------------------- | -------------------- |
| GET    | `/api/articles`            | Get all articles     |
| POST   | `/api/articles`            | Create an article    |
| GET    | `/api/articles/:articleId` | Get an article by ID |
| PUT    | `/api/articles/:articleId` | Update an article    |
| DELETE | `/api/articles/:articleId` | Delete an article    |

Individual resource endpoints return the corresponding user or article object rather than just its ID.

The application validates incoming user and article data and checks whether the requested resource exists before updating or deleting it.

### Additional Middleware Demonstrations

The project also retains additional routes for demonstrating authentication and access-control middleware:

- `POST /users/strict` – Demonstrates strict Basic authorization header checks.
- `POST /articles/strict` – Demonstrates strict article access-control checks.

These routes activate additional middleware checks through strict-mode request headers.

The `strictAuth` middleware checks the presence and format of the `Authorization` header and requires a non-empty value after the `Basic` scheme. It does not decode the credentials or verify the actual username and password.

The `demoArticleAccess` middleware performs demonstration-only authorization checks using the supplied header and role value. It does not decode or verify actual Basic Authentication credentials.

The middleware also operates in demonstration mode on the regular user and article routes unless the corresponding strict-mode header is enabled.

These checks are independent of Passport.js session authentication and should not be considered a replacement for real authentication or authorization.

## Error Handling and Logging

The application uses centralized error-handling middleware.

The error-handling functionality includes:

- A dedicated 404 handler for unknown routes.
- A global error handler for application errors.
- HTTP status codes associated with individual errors.
- Error messages displayed in HTML responses without filtering or HTML escaping, as an intentional educational simplification.
- Server-side logging of error details and stack traces for unexpected server errors.

Request logging records the request method, URL, timestamp, IP address and User-Agent.

For POST and PUT requests, request bodies are also logged with submitted email addresses and passwords masked.

## Installation and Usage

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/11.homework-passport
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

## Manual Testing

The application can be tested directly through a web browser and HTTP requests without requiring a separate frontend.

- Open the home page and navigate between articles, users, theme settings, registration and login.
- Register a new account using an email address and a password containing at least seven characters.
- Try registering another account with the same email address and verify that the server returns `409 Conflict`.
- Log in using the previously registered credentials.
- Access the protected page and verify that the authenticated user's email address is displayed.
- Try accessing `/protected` without an authenticated session and verify that the server returns `401 Unauthorized`.
- Log out and verify that access to the protected page is denied.
- Restart the server and verify that previously registered accounts are no longer available.
- Change the website theme and verify that the preference persists through the `theme` cookie.
- Navigate between user and article pages and verify that Pug and EJS templates render correctly.
- Use an HTTP client such as Postman to test the JSON API endpoints and the additional strict-mode middleware routes.
