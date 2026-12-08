# Task Tracker

A simple full-stack task tracker. The React client displays tasks and lets you add tasks, mark them as done or to do, and delete them. The Express API stores task data in MySQL and includes sample users and tasks for local development.

## Tech stack

- React and Vite
- Node.js and Express
- MySQL 8.4, run with Docker Compose

## Requirements

- Node.js and npm
- Docker Desktop with Docker Compose

## Run locally

1. Create the local environment file and set your own database passwords:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

   Replace `MYSQL_ROOT_PASSWORD` and `MYSQL_PASSWORD` with local development passwords. The `.env` file is ignored by Git.

2. Start MySQL from the project root:

   ```powershell
   docker compose up -d
   docker compose ps
   ```

   Wait until the `mysql` service reports `healthy`. On its first initialization, Docker creates the `task_tracker` database and loads the schema and sample data from `server/schema.sql`. MySQL is available locally on port `3307` by default.

3. Start the API in a separate terminal:

   ```powershell
   cd server
   npm install
   node server.js
   ```

   The API runs at `http://localhost:3000`. Check `http://localhost:3000/health` for its health endpoint.

4. Start the client in another terminal:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

## API routes

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/tasks` | List tasks with their owner names |
| `GET` | `/tasks/:id` | Get a task by ID |
| `POST` | `/tasks` | Create a task |
| `PUT` | `/tasks/:id` | Update a task title or status |
| `DELETE` | `/tasks/:id` | Delete a task |

The client uses the API at `http://localhost:3000`, so keep the API and MySQL running while using it.
