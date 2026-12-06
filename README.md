# Booking & Appointment Request Manager

A full-stack appointment scheduling and request management application featuring a dual-view interface (**Client Booking** and **Operator Desk**) backed by a REST API and relational database. Built with a modular folder structure, classic editorial UI, responsive layout, and subtle ambient background motion.

## Key Features

- **Dual-View Workspace (Single App):** Switch seamlessly between **Client Booking** and **Operator Desk** without leaving the page or logging into separate portals.
- **Live Slot Availability & Conflict Prevention:**
  - Client view checks active (`pending` or `confirmed`) bookings for the selected date and disables already-taken time slots.
  - Backend controller enforces a conflict check on `POST /api/bookings` (`409 Conflict`) to prevent double-booking active slots.
- **Operator Schedule Management:**
  - Summary counters for **Total Requests**, **Pending Review**, **Confirmed**, and **Completed** bookings (plus a pending badge in the header).
  - Filter by status (`all`, `pending`, `confirmed`, `completed`, `declined`) and search by client name, email, or service type.
  - Transition booking statuses (`Confirm`, `Decline`, `Complete`), save internal operator notes (`PATCH /api/bookings/:id`), or remove entries (`DELETE /api/bookings/:id`).
- **Classic Responsive UI & Motion Background:** Warm editorial styling with CSS keyframe ambient orbs, rotating dashed rings, and gentle pointer parallax.
- **Confirmation Email:**
  - Sending automated confirmation and decline emails to client email addresses.

## Tech Stack

- **Frontend:** React (Vite), JavaScript (ES Modules), CSS3
- **Backend:** Node.js, Express, `mysql2` (connection pooling), `cors`, `dotenv`
- **Database:** MySQL / TiDB Cloud

## Project Structure

```text
booking-manager/
├── backend/
│   ├── config/
│   │   └── db.js                  # MySQL / TiDB connection pool
│   ├── controllers/
│   │   └── bookingController.js   # Validation, conflict checks & CRUD logic
│   ├── routes/
│   │   └── bookingRoutes.js       # /api/bookings route definitions
│   ├── sql/
│   │   └── schema.sql             # Database & bookings table schema
|   ├── Utils/
│   │   └── mailer.js              # Email confirmation
│   ├── .env.example               # Backend environment variable template
│   ├── package.json
│   └── server.js                  # Express entry point & /api/health route
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── bookingApi.js      # Centralized API client functions
    │   ├── components/
    │   │   ├── ClientBookingView.jsx
    │   │   ├── MotionBackground.jsx
    │   │   ├── Navbar.jsx
    │   │   └── OperatorDashboardView.jsx
    │   ├── constants/
    │   │   └── bookingConfig.js   # Services & daily time slots
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    ├── .env.example               # Frontend environment variable template
    └── package.json
|__ email-confiramation/   <-- new Vercel project (Root Directory = email-confirmation)
    ├── api/
    │   └── send-email.js
    └── package.json