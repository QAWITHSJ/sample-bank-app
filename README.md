# Sample Bank Projects

A simple Vue.js + Express sample app for Playwright automation training. It uses JSON files as the data store instead of a database and exposes customer and account CRUD flows on localhost.

## Features

- Customer registration, edit, and delete
- Account creation, edit, and delete
- JSON file-backed backend storage
- Localhost-ready setup for Playwright automation practice

## Project structure

- `src/` - Vue frontend UI
- `server/` - Express JSON API backend
- `tests/` - Playwright automation tests

## Prerequisites

- Node.js 18+ recommended
- npm

## Install dependencies

```bash
npm install
```

## Run the app locally

Start both the backend API and frontend together:

```bash
npm run dev
```

This will run:

- API server at `http://localhost:3001`
- Frontend at `http://localhost:5173`

## Build for production

```bash
npm run build
```

## Run Playwright tests

```bash
npx playwright test
```

## Notes

- The app uses JSON files stored in `server/data/` for persistence.
- The Playwright config is set up to launch the app automatically via the local web server.
