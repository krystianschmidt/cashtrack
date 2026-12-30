# cashtrack

[![CI](https://github.com/krystianschmidt/cashtrack/actions/workflows/ci.yml/badge.svg)](https://github.com/krystianschmidt/cashtrack/actions/workflows/ci.yml)

A personal finance tracker to host yourself: a mobile-first web app, a REST API and a PostgreSQL database.

- Record income and expenses, browse them by month and filter them
- Sort them into categories with your own icons and colors
- Set a budget for a category and see how much of it is spent

**Status:** hobby project in development, not ready for real data yet. The totals on the home screen, the report and most settings are still placeholders. The Android app cannot connect to a server yet.

## Try it

You only need Docker:

```bash
git clone https://github.com/krystianschmidt/cashtrack.git
cd cashtrack
docker compose up --build
```

Open <http://localhost:8080> and register a user. `docker compose down --volumes` removes everything again, including the data.

## How it is built

```mermaid
flowchart LR
    client[Browser] --> frontend["nginx<br>web app"]
    frontend -- /api --> backend["Spring Boot<br>REST API"]
    backend --> db[(PostgreSQL)]
```

| Folder | Content |
|---|---|
| [`backend`](backend) | REST API with Java 17, Spring Boot 2.7, Spring Security and Hibernate |
| [`frontend`](frontend) | Web app with Angular 17 and Ionic 7, and the Android project with Capacitor 5 |
| [`deploy`](deploy) | Production stack, and how a push to `main` gets to the server |

The backend follows the Clean Architecture. Each layer is a Maven module and only knows the layers below it:

| Module | Content |
|---|---|
| `plugins` | Spring Boot application: controllers, security, persistence |
| `adapters` | Mapping between entities and the JSON of the API |
| `application` | Use cases |
| `domain` | Entities, business rules and the interfaces that `plugins` implements |
| `abstractioncode` | Shared helpers |

## Development

You need JDK 17, Node.js 24 and Docker. In VS Code, the default build task (Ctrl+Shift+B) starts everything. By hand, use one terminal each:

```bash
docker compose up -d db                 # PostgreSQL on localhost:5432
cd backend && ./mvnw spring-boot:run    # API on http://localhost:8080/api
cd frontend && npm ci && npm start      # web app on http://localhost:8100
```

The web app reloads when you save a file and forwards `/api` to the backend.

Run the tests:

```bash
cd backend && ./mvnw verify
cd frontend && npm run test:ci          # needs Chrome
```

Open the Android project in Android Studio:

```bash
cd frontend && npm run build && npx cap sync android && npx cap open android
```

## Credits

Built together with [Paul Schweng](https://github.com/paul-schweng) until 2024. The module layout of the backend started from the Clean Architecture template of the software engineering course at DHBW Karlsruhe. This repository combines the former repositories `cashtrack-backend` and `cashtrack-frontend`, including their history.
