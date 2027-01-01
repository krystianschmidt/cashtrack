# cashtrack

[![CI](https://github.com/krystianschmidt/cashtrack/actions/workflows/ci.yml/badge.svg)](https://github.com/krystianschmidt/cashtrack/actions/workflows/ci.yml)

A personal finance tracker to host yourself: a mobile-first web app, a REST API and a PostgreSQL database.

- Record income and expenses, browse them by month and filter them
- Sort them into categories with your own icons and colors
- Set a monthly budget for a category and see how much of it is spent
- Export everything as a CSV file for a spreadsheet
- Several users with separate data. Registration needs an invitation, and signing in needs a password and a code from an authenticator app.
- In English and German, like the browser or as chosen in the settings

**Status:** hobby project in development, not ready for real data yet. The Android app cannot connect to a server yet.

## Try it

You only need Docker:

```bash
git clone https://github.com/krystianschmidt/cashtrack.git
cd cashtrack
docker compose up --build
```

The backend writes an invitation code for the first user, the administrator, to its log:

```bash
docker compose logs backend | grep invitation
```

Register with it on <http://localhost:8080/auth/register>. Administrators invite everyone else on their profile page.

`docker compose down --volumes` removes everything again, including the data.

## How it is built

```mermaid
flowchart LR
    client[Browser] --> frontend["nginx<br>web app"]
    frontend -- /api --> backend["Spring Boot<br>REST API"]
    backend --> db[(PostgreSQL)]
```

| Folder | Content |
|---|---|
| [`backend`](backend) | REST API with Java 25 and Spring Boot 4.2: Spring Security, Spring Data JDBC and Flyway |
| [`frontend`](frontend) | Web app with Angular 22 and Ionic 9, and the Android project with Capacitor 9 |
| [`e2e`](e2e) | End-to-end tests of the whole application with Playwright |
| [`deploy`](deploy) | Production stack, and how a push to `main` gets to the server |

The backend has one package per topic:

| Package | Content |
|---|---|
| `account` | Users, invitations and signing in |
| `category` | Categories and their budgets |
| `transaction` | Income and expenses |
| `report` | What was earned and spent in a month, in total and by category |

The database schema grows by the scripts in [`db/migration`](backend/src/main/resources/db/migration), which run when the backend starts. A script that is on `main` must not change any more, because it has already run on the server. Add a new one instead.

## Development

You need JDK 25, Node.js 24 and Docker. In VS Code, the default build task (Ctrl+Shift+B) starts everything. By hand, use one terminal each:

```bash
docker compose up -d db                 # PostgreSQL on localhost:5432
cd backend && ./mvnw spring-boot:run    # API on http://localhost:8080/api
cd frontend && npm ci && npm start      # web app on http://localhost:8100
```

The web app reloads when you save a file and forwards `/api` to the backend.

Run the tests:

```bash
cd backend && ./mvnw verify             # needs Docker for a PostgreSQL of its own
cd frontend && npm run lint && npm run test:ci
```

The end-to-end tests use the finished images in Chrome, and check with [axe](https://github.com/dequelabs/axe-core) that the pages are easy to read and that everything has a name for screen readers. They register a user, so they need an invitation code from the log or from the profile page of an administrator:

```bash
docker compose up --build --detach
cd e2e && npm ci && INVITATION=<code> npm test
```

Open the Android project in Android Studio:

```bash
cd frontend && npm run build && npx cap sync android && npx cap open android
```

## Credits

Built together with [Paul Schweng](https://github.com/paul-schweng) until 2024. This repository combines the former repositories `cashtrack-backend` and `cashtrack-frontend`, including their history. The backend has been rewritten since then. Its first version is still in the history and started from the Clean Architecture template of the software engineering course at DHBW Karlsruhe.
