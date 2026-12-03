# 🎉 EventHive — Event & Ticket Booking Backend API

A scalable, modular RESTful backend API for managing community events, real-time seat inventory, ticket bookings with atomic PostgreSQL transactions, and role-based access control (**RBAC**).

---

## 🔗 Project Links

- **GitHub Repository:** https://github.com/mosharof-dev/eventhive-backend
- **Live Deployment URL:** `https://your-live-deployment-url.onrender.com` *(Replace after deploying)*
- **Technical Interview Video:** `https://youtu.be/your-video-link` *(Replace with public YouTube Unlisted / Google Drive link)*

---

## ✨ Key Features

- **Role-Based Access Control (RBAC):** Supports `attendee` (default) and `organizer` roles with strict route-level authorization and ownership checks.
- **Stateless JWT Authentication:** Secure password hashing with `bcrypt` and JWT authentication supporting both `Authorization: Bearer <token>` and `Authorization: <token>` headers.
- **Native PostgreSQL + Raw Parameterized SQL:** Built directly on `pg.Pool` (no ORM) using parameterized queries (`$1, $2, ...`) to completely prevent SQL injection.
- **Transactional Seat Inventory:** Uses PostgreSQL transactions (`BEGIN` / `COMMIT` / `ROLLBACK`) with row-level locking (`FOR UPDATE`) to prevent overselling during bookings and restore seats reliably on cancellation.
- **Dynamic Event Updates & Safe Deletion:** Dynamically updates only provided fields, recalculates `available_seats` when `total_seats` changes, blocks deletion of events with `confirmed` bookings, and cascades deletion of `cancelled` bookings.
- **Centralized Error Handling & Zod Validation:** Custom `AppError` class, Zod schema validation middleware, and a 4-parameter Express 5 error handler returning consistent JSON responses without exposing stack traces or raw SQL errors.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime** | Node.js (LTS) |
| **Language** | TypeScript (`strict: true`) |
| **Framework** | Express.js 5.x |
| **Database** | PostgreSQL (NeonDB) via native `pg` (`Pool`) |
| **Authentication** | `jsonwebtoken` (JWT) & `bcrypt` |
| **Validation** | `zod` |
| **Architecture** | Feature-based Modular Layered Architecture (`route` → `controller` → `service`) |

---

## 📂 Project Structure

```text
eventhive-backend/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── README.md
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── index.ts
    ├── db/
    │   └── index.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   ├── notFound.middleware.ts
    │   └── validate.middleware.ts
    ├── types/
    │   └── express.d.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── parseId.ts
    │   └── sendResponse.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.route.ts
        │   ├── auth.service.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.route.ts
        │   ├── event.service.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.route.ts
            ├── booking.service.ts
            └── booking.validation.ts
```

---

## 🗄️ Database Schema

Tables and constraints are automatically initialized on server startup via `src/db/index.ts`:

- **`users`**: `id`, `name`, `email` (`UNIQUE`), `password` (bcrypt hashed), `role` (`attendee` | `organizer`, default `attendee`), `created_at`, `updated_at`
- **`events`**: `id`, `title`, `description`, `category`, `date` (`TIMESTAMPTZ`), `location`, `total_seats` (`> 0`), `available_seats` (`>= 0 AND <= total_seats`), `price` (`NUMERIC(10,2) >= 0`), `organizer_id` (`FK -> users.id`), `created_at`, `updated_at`
- **`bookings`**: `id`, `event_id` (`FK -> events.id ON DELETE CASCADE`), `attendee_id` (`FK -> users.id`), `tickets_booked` (`> 0`), `total_price` (`NUMERIC(10,2)`), `status` (`confirmed` | `cancelled`, default `confirmed`), `created_at`, `updated_at`

---

## ⚙️ Local Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/mosharof-dev/eventhive-backend.git
cd eventhive-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

Example `.env` (see `.env.example`):
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@host:5432/eventhive?sslmode=verify-full
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
```

| Variable | Description |
| :--- | :--- |
| `PORT` | Port number for the Express server (default: `5000`) |
| `NODE_ENV` | Runtime environment (`development` or `production`) |
| `DATABASE_URL` | PostgreSQL connection string (NeonDB / Supabase / Aiven / Local) |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | Token expiration duration (e.g., `7d`) |

### 4. Run the server
```bash
# Development mode (hot reload with tsx)
npm run dev

# Production build & start
npm run build
npm start
```

---

## 👥 Roles & Permissions

| Role | Permissions |
| :--- | :--- |
| **attendee** | Register, log in, browse/search events, book tickets, view own booking history, cancel own bookings |
| **organizer** | All attendee permissions (**cannot** book tickets for their own events → `403`), plus create, update, and delete their own events |

---

## 🌐 API Endpoints Documentation

**Base Path:** `/api/v1`

> **Auth Header:** All protected endpoints accept either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

### Summary Table

| # | Method | Endpoint | Access | Description |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` default or `organizer`) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticate user and receive JWT token |
| 3 | `POST` | `/api/v1/events` | Organizer | Create a new event |
| 4 | `GET` | `/api/v1/events` | Public | List all events (optional `?search=` on title/description) |
| 5 | `GET` | `/api/v1/events/:id` | Public | Get single event with nested `organizer` details |
| 6 | `PATCH` | `/api/v1/events/:id` | Owner Organizer | Partially update event & recalculate available seats |
| 7 | `DELETE` | `/api/v1/events/:id` | Owner Organizer | Delete event (blocked if confirmed bookings exist) |
| 8 | `POST` | `/api/v1/bookings` | Authenticated | Book tickets (organizers cannot book own events) |
| 9 | `GET` | `/api/v1/bookings` | Authenticated | Get logged-in user's bookings with nested `event` details |
| 10 | `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel booking and restore seats |

---

### 🔹 Authentication Endpoints

#### 1. User Registration — `POST /api/v1/auth/signup`
- **Request Body:**
```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-12-02T09:00:00.000Z",
    "updated_at": "2026-12-02T09:00:00.000Z"
  }
}
```
- **Errors:** `400` Validation Error · `409` Email already registered

#### 2. User Login — `POST /api/v1/auth/login`
- **Request Body:**
```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```
- **Response (`200 OK`):**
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
- **Errors:** `400` Validation Error · `401` Invalid email or password

---

### 🔹 Events Endpoints

#### 3. Create Event — `POST /api/v1/events` *(Organizer Only)*
- **Request Body:**
```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```
- **Response (`201 Created`):** Returns created event with `available_seats = total_seats` and `organizer_id` extracted from JWT.
- **Errors:** `400` Validation Error · `401` Unauthorized · `403` Forbidden

#### 4. Get All Events — `GET /api/v1/events` *(Public)*
- **Optional Query:** `?search=TypeScript` (case-insensitive `ILIKE` search on `title` and `description`).
- **Response (`200 OK`):** Returns events ordered by `created_at DESC` (or `[]` if none found).

#### 5. Get Single Event — `GET /api/v1/events/:id` *(Public)*
- **Response (`200 OK`):** Returns event details with nested `organizer: { id, name, email }`.
- **Errors:** `400` Invalid ID · `404` Event not found

#### 6. Update Event — `PATCH /api/v1/events/:id` *(Owner Organizer Only)*
- **Request Body** *(at least one updatable field required)*:
```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```
- **Business Rule:** Updating `total_seats` recalculates `available_seats = new_total_seats - confirmed_tickets_sold`. Rejects with `400` if lower than already sold tickets.
- **Response (`200 OK`):** Returns updated event.
- **Errors:** `400` Validation / empty body / seats below sold · `401` · `403` Not owner · `404` Event not found

#### 7. Delete Event — `DELETE /api/v1/events/:id` *(Owner Organizer Only)*
- **Business Rule:** Prohibited (`400`) if any `confirmed` bookings exist. Remaining `cancelled` bookings are cascade-deleted.
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```
- **Errors:** `400` Has confirmed bookings / invalid ID · `401` · `403` Not owner · `404` Event not found

---

### 🔹 Bookings Endpoints

#### 8. Book Event Tickets — `POST /api/v1/bookings` *(Authenticated)*
- **Request Body:**
```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```
- **Response (`201 Created`):**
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
    "created_at": "2026-12-02T11:15:00.000Z",
    "updated_at": "2026-12-02T11:15:00.000Z"
  }
}
```
- **Errors:** `400` Validation / insufficient seats / past event · `401` · `403` Organizer booking own event · `404` Event not found

#### 9. Get User Bookings — `GET /api/v1/bookings` *(Authenticated)*
- **Response (`200 OK`):**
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
        "date": "2026-12-20T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-12-02T11:15:00.000Z"
    }
  ]
}
```
- **Errors:** `401` Unauthorized

#### 10. Cancel Booking — `PATCH /api/v1/bookings/:id/cancel` *(Booking Owner Only)*
- **Response (`200 OK`):** Updates booking status to `cancelled` and restores `tickets_booked` to the event's `available_seats`.
- **Errors:** `400` Invalid ID / event already started · `401` · `403` Not booking owner · `404` Booking not found · `409` Already cancelled

---

## 🚨 Standard Response & Status Codes

**Success Response:**
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

| Status Code | Meaning |
| :-: | :--- |
| `200` | OK (`GET`, `PATCH`, `DELETE`) |
| `201` | Created (`POST`) |
| `400` | Bad Request (validation failure, invalid ID, sold out, past event, active bookings on delete) |
| `401` | Unauthorized (missing, invalid, or expired JWT) |
| `403` | Forbidden (insufficient role, non-owner, organizer booking own event) |
| `404` | Not Found (resource or route does not exist) |
| `409` | Conflict (duplicate email, already cancelled booking) |
| `500` | Internal Server Error |
