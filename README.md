# OhoMAN Service Booking Platform

Production-style full-stack implementation for OhoMAN with a React frontend and Node.js + MongoDB backend.

## Stack

- Frontend: React (Vite), React Router
- Backend: Node.js, Express
- Database: MongoDB, Mongoose
- Auth: JWT + bcrypt

## Features

- Service discovery by location and category
- Sort by distance, rating, or price
- "Available now" filter
- Provider details page
- Booking form with date, slot, address, and notes
- User signup/login
- Protected "My Bookings" dashboard with status filter

## Project Structure

```text
.
├── web/                         # React frontend source
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── pages/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── src/                         # Express + MongoDB backend source
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   └── utils/
├── index.html                   # Vite entry
├── server.js                    # API server + production static serving
├── vite.config.mjs
├── .env.example
└── package.json
```

## Environment

Create `.env` from `.env.example`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/ohoman_service_booking
JWT_SECRET=replace-with-a-long-random-secret
```

## Install

```bash
npm install
```

## Seed Data

```bash
npm run seed
```

Seeds:
- Provider catalog
- Demo user:
  - Email: `demo@ohoman.local`
  - Password: `demo123`

## Run in Development

Run API + React together:

```bash
npm run dev
```

- React app: `http://localhost:5173`
- API: `http://localhost:3000`

## Build Frontend for Production

```bash
npm run build:web
npm start
```

After build, Express serves React from `dist/`.

## API Endpoints

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Providers

- `GET /api/providers/services`
- `GET /api/providers?location=&service=&availableNow=&sortBy=&page=&limit=`
- `GET /api/providers/:id`

### Bookings (Protected)

- `GET /api/bookings`
- `GET /api/bookings/:id`
- `POST /api/bookings`

Example booking payload:

```json
{
  "providerId": "mongo_object_id",
  "address": "Flat 12, Koramangala",
  "scheduleDate": "2026-04-30",
  "scheduleSlot": "10:00 - 12:00",
  "notes": "Fan wiring issue in bedroom"
}
```
