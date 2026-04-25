# OhoMAN Service Discovery & Booking

Mini working module for the OhoMAN candidate assignment. Users can search nearby service providers, sort/filter results, view details, and confirm a booking.

## Features

- Manual location input
- Service selection: Electrician, Plumber, Cleaning, AC Repair, Carpenter
- Provider list with name, service, rating, distance, ETA, availability, and price
- Booking details modal with confirm booking flow
- Basic login/signup
- Sort by distance or rating
- Available Now filter
- Node.js backend with local JSON persistence

## Tech Stack

- Frontend: React 18, HTML, CSS
- Backend: Node.js HTTP server
- Storage: Local JSON file at `data/db.json`

This project intentionally avoids external npm dependencies so reviewers can run it quickly.

## Setup

```bash
npm start
```

Open:

```text
http://localhost:3000
```

## Demo Login

```text
Email: demo@ohoman.local
Password: demo123
```

You can also create a new account from the signup tab.

## API Endpoints

```text
GET  /api/providers?location=Koramangala&service=Electrician&sortBy=distance&availableNow=false
POST /api/signup
POST /api/login
POST /api/bookings
GET  /api/bookings?userId=user-demo
```

## Project Structure

```text
.
├── data/
│   └── db.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── server.js
├── package.json
└── README.md
```

## Notes For Evaluation

- The backend stores users, providers, and bookings in `data/db.json`.
- Provider search supports service, location, availability, and sorting.
- Booking confirmation persists a booking and shows it in the recent bookings panel.
- Passwords are plain text because this is a small assignment module. In production, they should be hashed and protected with session/JWT authentication.
