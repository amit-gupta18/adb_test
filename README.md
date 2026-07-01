# Adbrew ToDo App

A full-stack ToDo application with a Django/DRF backend, React frontend, and MongoDB for persistence — all running in Docker.

## Structure

```
src/
├── app/                        # React frontend (port 3000)
│   └── src/
│       ├── App.js              # Presentation component
│       └── useTodos.js         # Custom hook — fetch logic, state, error handling
├── rest/                       # Django backend (port 8000)
│   └── rest/
│       ├── views.py            # HTTP layer — delegates to TodoService
│       ├── services.py         # TodoRepository + TodoService (validation, data access)
│       ├── settings.py         # Django config (env-based DEBUG & SECRET_KEY)
│       └── urls.py             # Route: /todos/ → TodoListView
├── db/                         # MongoDB data directory (port 27017)
└── requirements.txt            # Python dependencies
```

## Setup

1. Clone this repository:
```
git clone <repo-url>
```

2. Set the environment variable for the code path:
```
export ADBREW_CODEBASE_PATH="{path_to_repository}/src"
```

3. Build containers (first time or after Dockerfile changes):
```
docker-compose build
```

4. Start containers:
```
docker-compose up -d
```

5. Verify all 3 containers are running:
```
docker ps
```
Expected output:
```
CONTAINER ID   IMAGE               COMMAND                  CREATED         STATUS         PORTS                      NAMES
e445be7efa61   adbrew_test_api     "bash -c 'cd /src/re…"   3 minutes ago   Up 2 seconds   0.0.0.0:8000->8000/tcp     api
0fd203f12d8a   adbrew_test_app     "bash -c 'cd /src/ap…"   4 minutes ago   Up 3 minutes   0.0.0.0:3000->3000/tcp     app
884cb9296791   adbrew_test_mongo   "/usr/bin/mongod --b…"   4 minutes ago   Up 3 minutes   0.0.0.0:27017->27017/tcp   mongo
```

6. Access the app at http://localhost:3000 and the API at http://localhost:8000/todos/

## API

### `GET /todos/`

Returns all todos (capped at 100 documents).

```json
[
  { "_id": "6843...", "description": "Learn Docker" },
  { "_id": "6843...", "description": "Learn React" }
]
```

### `POST /todos/`

Creates a new todo. Requires a JSON body with a `description` field.

```json
{ "description": "Learn MongoDB" }
```

**Validation rules:**
- `description` is required, must be a non-empty string.
- Keys starting with `$` are rejected (MongoDB operator injection prevention).
- Only the `description` field is persisted; all other fields are ignored.

**Error responses:**
- `400 Bad Request` — validation failure (missing/empty description, `$`-prefixed keys).
- `500 Internal Server Error` — MongoDB unavailable (safe JSON message, no traceback leak).

## Architecture

### Backend

The backend follows a **view → service → repository** separation:

- **`views.py`** — Handles HTTP concerns only (parsing requests, choosing status codes, returning responses). Catches `ValidationError` → 400 and `PyMongoError` → 500.
- **`services.py`** — Contains `TodoService` (input validation, business logic) and `TodoRepository` (all direct MongoDB calls). The repository accepts a collection via constructor for testability.

### Frontend

The frontend separates data-fetching from presentation:

- **`useTodos.js`** — Custom hook encapsulating all state (`todos`, `loading`, `submitting`, `error`), API calls, and error handling. Uses a `fetchJSON` wrapper that checks `res.ok` before parsing JSON.
- **`App.js`** — Pure presentation component consuming the hook. Renders the todo list, form, error banner, and loading indicator.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `ADBREW_CODEBASE_PATH` | (required) | Host path to `src/` for Docker volume mounts |
| `MONGO_HOST` | `localhost` | MongoDB hostname (set to `mongo` in Docker) |
| `MONGO_PORT` | `27017` | MongoDB port |
| `DJANGO_SECRET_KEY` | hardcoded fallback | Django secret key |
| `DJANGO_DEBUG` | `False` | Set to `True` to enable Django debug mode |
| `REACT_APP_API_URL` | `http://localhost:8000` | Backend API base URL for the frontend |

## Tips

1. View container logs: `docker logs -f --tail=100 {container_name}`
2. Enter a container: `docker exec -it {container_name} bash`
3. Stop all containers: `docker-compose down`
4. Restart a container: `docker restart {container_name}`
