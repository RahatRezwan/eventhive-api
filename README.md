# EventHive API

A modular backend for an **Event & Ticket Booking Platform**. Organizers publish community events, attendees browse and book tickets against a live seat inventory, and every booking is priced and validated automatically.

- **Live API:** https://eventhive-api-umber.vercel.app
- **GitHub repository:** https://github.com/RahatRezwan/eventhive-api
- **Interview video 1:** https://drive.google.com/file/d/1ckk-Yc6TlCzkxOjlbgv2JhggfmEdphD3/view?usp=sharing
- **Interview video 2:** https://drive.google.com/file/d/1Jqum2NNZl_aI5hA2XNwqb4WZVYgyXeQT/view?usp=sharing

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Runtime | Node.js 22 (LTS) |
| Language | TypeScript (strict mode) |
| Framework | Express 5 |
| Database | PostgreSQL via native `pg` `Pool` (raw, parameterized SQL, no ORM) |
| Auth | `jsonwebtoken` (JWT) + `bcrypt` (10 salt rounds) |
| Validation | Zod, through a reusable `validateRequest` middleware |
| Errors | Centralized error middleware with a custom `AppError` class |

---

## Features

- Signup and login with hashed passwords and JWT authentication
- Role-based access control: `attendee` and `organizer`
- Organizers create, update and delete only their own events
- Public event listing with case-insensitive search on title and description
- Ticket booking with seat inventory checks and automatic price calculation
- Booking history and cancellation, which returns the seats to the event
- Seat recalculation when an organizer changes `total_seats`
- Integrity rules enforced in PostgreSQL too (`CHECK`, `UNIQUE`, `NOT NULL`, foreign keys), so an event can never be overbooked

---

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/          environment configuration
├── const/           user roles
├── db/              pg pool and table creation
├── types/           shared TypeScript types
├── middleware/      auth, request validation, logger, 404 and global error handler
├── utils/           AppError and sendResponse
└── modules/
    ├── auth/        auth.route → auth.controller → auth.service
    ├── events/      event.route → event.controller → event.service
    └── bookings/    booking.route → booking.controller → booking.service
```

Each module also has its own `*.validation.ts` (Zod schemas) and `*.interface.ts` (payload types).

---

## Getting Started

### Prerequisites

- Node.js 22+
- A PostgreSQL database (NeonDB, Supabase or Aiven)

### Installation

```bash
git clone https://github.com/RahatRezwan/eventhive-api.git
cd eventhive-api
npm install
cp .env.example .env
```

Fill in `.env`, then start the development server:

```bash
npm run dev
```

The tables are created automatically on first start.

### Environment Variables

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the server in watch mode |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled server from `dist/` |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

---

## Database Schema

**users**: `id`, `name`, `email` (unique), `password` (hashed, never returned), `role` (`attendee` | `organizer`, default `attendee`), `created_at`, `updated_at`

**events**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats` (> 0), `available_seats` (0 to `total_seats`), `price` (≥ 0, 2 decimals), `organizer_id` → `users.id`, `created_at`, `updated_at`

**bookings**: `id`, `event_id` → `events.id` (cascade delete), `attendee_id` → `users.id`, `tickets_booked` (> 0), `total_price` (2 decimals), `status` (`confirmed` | `cancelled`, default `confirmed`), `created_at`, `updated_at`

---

## Authentication

Protected endpoints read the JWT from the `Authorization` header. Both formats are accepted:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

The token payload is `{ "id": <user id>, "role": "<role>" }`.

---

## API Endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access |
| :--- | :--- | :--- | :--- |
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer (owner) |
| 7 | DELETE | `/events/:id` | Organizer (owner) |
| 8 | POST | `/bookings` | Attendee or Organizer |
| 9 | GET | `/bookings` | Any authenticated user |
| 10 | PATCH | `/bookings/:id/cancel` | Booking owner |

### 1. User Registration

`POST /api/v1/auth/signup`

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation failure · `409` email already registered

### 2. User Login

`POST /api/v1/auth/login`

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` validation failure · `401` invalid email or password

### 3. Create Event

`POST /api/v1/events` (organizer only)

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

`organizer_id` comes from the JWT, never from the body. `available_seats` starts equal to `total_seats`.

Errors: `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`

`search` is optional and does a case-insensitive partial match on `title` or `description`. Results are ordered newest first.

**200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

### 5. Get Single Event

`GET /api/v1/events/:id`

**200 OK**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z",
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    }
  }
}
```

Errors: `400` invalid id · `404` event not found

### 6. Update Event

`PATCH /api/v1/events/:id` (organizer who created the event)

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one is required, and only the fields sent are changed.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Seat adjustment:** when `total_seats` changes, `available_seats = new total_seats − confirmed tickets sold`. If the new total is lower than the tickets already sold, the request is rejected with `400`. A new `price` applies only to future bookings.

**200 OK**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors: `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

### 7. Delete Event

`DELETE /api/v1/events/:id` (organizer who created the event)

An event with any `confirmed` booking cannot be deleted. Its `cancelled` bookings are removed together with the event.

**200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

### 8. Book Event Tickets

`POST /api/v1/bookings` (attendee or organizer)

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Rules, in order: the event must exist (`404`), organizers cannot book their own events (`403`), the event must not have started (`400`), and there must be enough seats (`400`). `total_price = price × tickets_booked`, and the booked seats are taken from the event's `available_seats`.

**201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

### 9. Get User Bookings

`GET /api/v1/bookings` (any authenticated user)

Returns only the caller's bookings, newest first.

**200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

Errors: `401` missing/invalid token

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` (owner of the booking)

Rules, in order: the booking must exist (`404`) and belong to the caller (`403`), must not already be cancelled (`409`), and its event must not have started (`400`). The tickets are returned to the event's `available_seats`.

**200 OK**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors: `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## Error Responses

Every error uses the same shape:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

`errors` is present for validation failures. Business-rule failures return a clear `message`, for example `"Insufficient available seats for this event"`. Stack traces and raw SQL errors are never sent to the client.

| Status | Meaning |
| :--- | :--- |
| `200` | Successful `GET`, `PATCH`, `DELETE` |
| `201` | Resource created |
| `400` | Validation failure or broken business rule |
| `401` | Missing, invalid or expired token |
| `403` | Wrong role, or the resource belongs to another user |
| `404` | Resource not found |
| `409` | Duplicate email or conflicting state |
| `500` | Unexpected server error |

---

## Deployment

- **API:** Vercel, configured by `vercel.json` (runs `src/server.ts` with `@vercel/node`).
- **Database:** NeonDB PostgreSQL. Set `DATABASE_URL`, `JWT_SECRET` and `JWT_EXPIRES_IN` in the Vercel project's environment variables.
