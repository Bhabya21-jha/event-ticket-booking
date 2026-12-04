# Event Ticket Booking System

A full-stack MERN app for booking event tickets with QR code check-in.

**Live demo:** https://event-ticket-booking-eta.vercel.app
**Backend API:** https://event-ticket-booking-ad97.onrender.com

> The backend runs on a free plan, so the first load may take up to a minute.

## Features

- Student and organizer roles (JWT authentication)
- Book one ticket per event and get a unique QR code
- Seat limit enforced with an atomic update, so no overbooking
- QR scanner for organizers; each ticket works only once and only on the event day
- Cancel ticket, attendee list and CSV export
- Event image and description, responsive UI
- Rate limiting, secure headers and password hashing

## Tech Stack

React (Vite), Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs
