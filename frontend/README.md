# cashtrack — frontend

Mobile and web client for **cashtrack**, a personal finance tracker I built as a hobby project and self-host on my home server.
One codebase runs as a web app (served by nginx) and as a native Android app (Capacitor).
The REST API lives in [cashtrack-backend](https://github.com/krystianschmidt/cashtrack-backend).

## Features

- Registration and login with password-strength checks
- **Home:** monthly overview of income and expenses
- **Transactions:** list, add and delete income and expenses per category
- **Budget:** categories with budgets and spending progress
- **Profile & settings:** theme, language, currency, notifications, security

## Tech stack

Angular 17 · Ionic 7 · Capacitor 5 (Android) · TypeScript · nginx (reverse proxy to the backend under `/api`) · Docker (multi-stage build)

## Development

Requirements: Node.js 20, the Ionic CLI (`npm install -g @ionic/cli`) and, for the Android app, Android Studio.

```bash
npm install
ionic serve                     # web app on http://localhost:8100
```

Android app:

```bash
ionic capacitor sync android    # copy the web build and plugins into the Android project
ionic cap open android          # open in Android Studio, then run on a device (USB debugging enabled)
```

## Deployment

The production build is served by nginx on port `6666`, which forwards `/api` to the backend container.
Both containers are started together via the `docker-compose.yml` in [cashtrack-backend](https://github.com/krystianschmidt/cashtrack-backend).

## Credits

Developed together with [Paul Schweng](https://github.com/paul-schweng).
