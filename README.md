# CineFlix (MERN)

This project is now a full MERN stack app:

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Auth: JWT + bcrypt
- Movie data: TMDB API proxied through backend

## Project structure

- `src/` - React frontend
- `server/` - Express API + MongoDB models/routes

## Environment setup

1. Frontend env:
   - Copy `.env.example` to `.env`
   - Set `VITE_API_BASE_URL` (default: `http://localhost:5000`)

2. Backend env:
   - Copy `server/.env.example` to `server/.env`
   - Set:
     - `MONGODB_URI`
     - `JWT_SECRET`
     - `TMDB_API_KEY`
     - `CLIENT_ORIGIN` (default: `http://localhost:5173,http://localhost:8080`)
     - `PORT` (default: `5000`)

## Install dependencies

```sh
npm install
npm install --prefix server
```

## Run in development

Run frontend + backend together:

```sh
npm run dev
```

Or run separately:

```sh
npm run dev:client
npm run dev:server
```

## Available scripts

- `npm run dev` - frontend + backend
- `npm run dev:client` - frontend only
- `npm run dev:server` - backend only
- `npm run dev:full` - alias of `npm run dev`
- `npm run build` - frontend production build
- `npm run test` - frontend tests
