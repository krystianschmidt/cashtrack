# cashtrack — backend

REST backend for **cashtrack**, a personal finance tracker (Android app and web app) that I built as a hobby project and self-host on my home server.
The matching client lives in [cashtrack-frontend](https://github.com/krystianschmidt/cashtrack-frontend).

## Features

- User registration and login (Spring Security, HTTP Basic + remember-me cookie, BCrypt-hashed passwords)
- Income and expense transactions
- Categories with optional budgets
- User report (e.g. biggest spending category)

## Architecture

The code follows **Clean Architecture**, split into Maven modules with dependencies pointing inwards only:

| Module | Responsibility |
|---|---|
| `domain` | Entities, value objects, repository interfaces, no framework code |
| `application` | Use cases / application services |
| `adapters` | Mapping between domain objects and REST resources |
| `plugins` | Spring Boot: REST controllers, security, JPA/Hibernate persistence, configuration |
| `abstractioncode` | Shared, framework-independent helpers |

## Tech stack

Java 11 · Spring Boot 2.7 · Spring Security · Spring Data JPA / Hibernate · MariaDB · Flyway · JUnit / Mockito · Docker (multi-stage build)

## Running it

The database password is read from the environment and is not stored in the repository.

1. Create a MariaDB database `cashtrack` and a user `cashtrack_user`.
   If the backend runs in Docker and MariaDB on the host, allow the Docker network for that user (e.g. host `172.17.0.%`).
2. Put the password into a local `.env` file next to `docker-compose.yml` (ignored by Git):

   ```env
   DB_PASSWORD=<your password>
   ```

3. Clone [cashtrack-frontend](https://github.com/krystianschmidt/cashtrack-frontend) next to this repository and start both:

   ```bash
   docker compose up --build -d
   ```

   The web app is then served on port `8080`, the API under `/api`.

After code changes, rebuild the images and restart the containers with the same command.

## Credits

Developed together with [Paul Schweng](https://github.com/paul-schweng). The module layout started from the Clean Architecture template of the software engineering course at DHBW Karlsruhe.
