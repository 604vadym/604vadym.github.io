# Docker

## Description

This project demonstrates containerizing a Node.js application using Docker and Docker Compose. The application and MongoDB database run in separate containers.

## Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine with Docker Compose.

## Installation and Setup

1. Clone the repository:

    ```bash
    git clone https://github.com/604vadym/604vadym.github.io.git
    ```

2. Navigate to the project directory:

    ```bash
    cd fullstack-js/nodejs/15.homework-docker
    ```

3. Create a `.env` file from the example:

    ```bash
    cp .env.example .env
    ```

4. Configure the environment variables in `.env`:

    ```env
    MONGO_USER=your_mongodb_username
    MONGO_PASS=your_mongodb_password
    MONGO_DB=your_database_name

    SESSION_SECRET=your_session_secret
    ```

## Running with Docker Compose

Build the application image and start the containers:

```bash
docker compose up --build
```

The application will be available at:

- http://localhost:3000

MongoDB is also exposed on port `27018` on the host.

To stop the containers:

```bash
docker compose down
```

MongoDB data is stored in a named Docker volume (`mongo_data`) and persists between container restarts. To remove the containers and database volume:

```bash
docker compose down -v
```

## Development

The application container runs `nodemon` and mounts the project directory, allowing source code changes to be detected automatically without rebuilding the image.
