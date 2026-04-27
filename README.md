<div align="center">
  <br />
  <h1>✨ OhoMAN Service Booking Platform</h1>
  <p>
    <strong>A production-ready, full-stack service discovery and booking application.</strong>
  </p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
    <img alt="Node.js" src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
    <img alt="Express" src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" />
    <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" />
  </p>
</div>

---

## 🌟 Overview

The **OhoMAN Service Booking Platform** is a premium, modern web application designed for seamless service discovery. Whether you need an electrician, a plumber, or a cleaner, OhoMAN connects you with top-rated professionals in your area.

### ✨ Key Features

- **🔍 Smart Discovery:** Filter services by location and category.
- **⚡ Real-time Availability:** Toggle the "Available now" filter for urgent needs.
- **📊 Advanced Sorting:** Sort professionals by distance, rating, or price.
- **📅 Secure Booking:** Integrated booking form capturing schedule, location, and specific notes.
- **🔒 Authentication:** Fully secure JWT-based user authentication system.
- **📋 Dashboard:** Track and manage your service bookings with ease.

---

## 🚀 Quick Start

### 1. Prerequisites

Make sure you have [Node.js](https://nodejs.org/) and [MongoDB](https://www.mongodb.com/) installed on your machine.

### 2. Installation

Clone the repository and install the dependencies:

```bash
git clone <repository-url>
cd ohoman-service-booking
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory. You can use the provided `.env.example` as a template:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/ohoman_service_booking
JWT_SECRET=your_super_secret_jwt_key_here
```

### 4. Seed the Database

Populate your database with sample providers and a demo user to get started quickly:

```bash
npm run seed
```

**Demo User Credentials:**
- **Email:** `demo@ohoman.local`
- **Password:** `demo123`

### 5. Run the Application

Start both the backend API and the Vite frontend concurrently:

```bash
npm run dev
```

- **Frontend (React):** [http://localhost:5173](http://localhost:5173)
- **Backend (API):** [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Project Architecture

A clean separation of concerns for maintainability and scalability.

```text
.
├── web/                         # React Frontend (Vite)
│   ├── components/              # Reusable UI components
│   ├── context/                 # React Context (Auth, etc.)
│   ├── lib/                     # API clients & utilities
│   ├── pages/                   # Application routes
│   └── styles/                  # Global CSS & Design System
├── src/                         # Node.js + Express Backend
│   ├── config/                  # Database & environment config
│   ├── middleware/              # Auth & error handlers
│   ├── models/                  # Mongoose schemas
│   ├── routes/                  # API endpoints
│   ├── seed/                    # Database seeding scripts
│   └── utils/                   # Helper functions
├── server.js                    # Express Server Entry Point
└── package.json
```

---

## 🔌 API Reference

### 🔐 Authentication (`/api/auth`)
- `POST /signup` - Register a new account
- `POST /login` - Authenticate and receive JWT
- `GET /me` - Retrieve current user profile (Protected)

### 🛠️ Providers (`/api/providers`)
- `GET /services` - List all available service categories
- `GET /` - Search providers (Accepts query params: `location`, `service`, `availableNow`, `sortBy`, `page`, `limit`)
- `GET /:id` - Get details for a specific provider

### 📅 Bookings (`/api/bookings`) - *Protected Routes*
- `GET /` - List user's bookings
- `GET /:id` - Get booking details
- `POST /` - Create a new booking

**Example Booking Payload:**
```json
{
  "providerId": "64b1c2d3e4f5...",
  "address": "Flat 12, Koramangala",
  "scheduleDate": "2026-04-30",
  "scheduleSlot": "Morning",
  "notes": "Fan wiring issue in bedroom"
}
```

---

## 🛠️ Building for Production

Compile the React frontend into static assets:

```bash
npm run build:web
```

Start the production server (Express will automatically serve the static files from the `dist/` folder):

```bash
npm start
```

---

<div align="center">
</div>
