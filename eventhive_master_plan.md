# 🎉 EventHive Backend — A to Z Master Plan & Roadmap

> [!IMPORTANT]
> **⏰ Deadline Alert (Check Korun!):**
> [README.md](file:///c:/Projects/eventhive-backend/README.md) onujayi:
> - **60 Marks Deadline:** Dec 02, 2026 – 11:59 PM (Ajke raat!)
> - **50 Marks Deadline:** Dec 03, 2026 – 11:59 PM (Agamikal raat)
> - **30 Marks Deadline:** Dec 24, 2026 – 11:59 PM
>
> Tension niyo na vai — project-ta khub-i clean ar structured. Niche step-by-step follow korle akdom cool mathay bujhe sesh korte parba!

---

## 🧠 Step 0: Project-ta Asole Ki? (2-Minute Big Picture)

**EventHive** holo akta **Event & Ticket Booking Backend API**. Ekhane shudhu:
- **3-ta Database Table:** `users`, `events`, `bookings`
- **2-ta Role:** `attendee` (ticket kine) ar `organizer` (event banay, edit/delete kore, ar onno karor event-er ticket kinte pare — nijer event-er ticket kinte pare na!)
- **10-ta API Endpoint:** Auth (2), Events (5), Bookings (3)

### ⚠️ Zero-Mark Policy (Sobcheye Important Rules)
Automated script diye tomader API test korbe. Ei rule-gulo 100% manbei:
1. **No ORM!** Prisma / Sequelize / TypeORM use kora jabe na. Shudhu `pg` (`Pool`) + raw SQL.
2. **Parameterized Query Mandatory:** Shob SQL query-te `$1, $2` use korba (`pool.query(sql, [val1, val2])`). Kokhonoi `${variable}` SQL string-e dhokaba na.
3. **Exact Naming (`snake_case`):** Request body, response body, URL path, HTTP method, status code — sob [README.md](file:///c:/Projects/eventhive-backend/README.md) er sathe 100% milte hobe.
4. **Express 5.x + TypeScript `strict: true`** use korte hobe.
5. **Password kokhonoi response-e pathaba na.**
6. **Exact Response Format:**
   - Success: `{ "success": true, "message": "...", "data": ... }`
   - Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errors` optional for business logic errors, stack trace / raw SQL error kokhonoi pathaba na).

---

## 🔍 Tomar Current Project Audit (Ekhon Ja Ache & Ja Fix Korte Hobe)

Ami tomar repo-ta check korlam. Tumi already basic folder structure ar kichu file baniye felso! Tobey 4-ta jinish ekhoni thik korte hobe:

1. **Bug in [src/config/index.ts](file:///c:/Projects/eventhive-backend/src/config/index.ts#L7):**
   - `process.env.PROT` lekha ache (`PORT` er jaygay `PROT` typo!). Eta `process.env.PORT` korte hobe, sathe `JWT_SECRET` ar `JWT_EXPIRES_IN` add korte hobe.
2. **Missing Packages in [package.json](file:///c:/Projects/eventhive-backend/package.json):**
   - Ekhon shudhu `express` install ache. Install korte hobe:
     - Dependencies: `pg`, `bcrypt`, `jsonwebtoken`, `dotenv`, `zod`, `cors` (optional, safe to add)
     - DevDependencies: `@types/pg`, `@types/bcrypt`, `@types/jsonwebtoken`, `@types/cors`
   - `package.json`-e `"build"` ar `"start"` script nei (deploy korar jonno lagbe).
3. **Module Setup Mismatch ([package.json](file:///c:/Projects/eventhive-backend/package.json#L82) vs [tsconfig.json](file:///c:/Projects/eventhive-backend/tsconfig.json#L10-L12)):**
   - `package.json`-e `"type": "commonjs"`, kintu `tsconfig.json`-e `"module": "esnext"`, `"moduleResolution": "bundler"`, `"verbatimModuleSyntax": true`. Eta production build (`tsc`) korar somoy jhamela korbe. Clean setup-er jonno Node + CommonJS (`"module": "commonjs"`, `"moduleResolution": "node"`) athoba pure ESM (`"type": "module"` + `"module": "nodenext"`) choose kore consistent rakhte hobe.
4. **Architecture Split:**
   - [src/server.ts](file:///c:/Projects/eventhive-backend/src/server.ts) e `app` ar `app.listen` eksathe ache. Professional layered pattern onujayi `src/app.ts` (Express app, middleware, routes) ar `src/server.ts` (DB test + server start) alada korba.

---

## ⏱️ Total Time Estimate (Koto Hour Lagbe?)

Tumi jodi **bujhe bujhe, nijeke shikhe, clean code likhe, test + deploy + video** sob eksathe koro:

| Mode | Total Time | Kemon Kore Hobe |
| :--- | :---: | :--- |
| **🚀 Focused Sprint (Ajker 60-Marks Deadline Target)** | **8 – 10 Hours** | Focused thakle ajke raat 11:59 PM er moddhei full complete + deploy + video possible! |
| **📚 Deep Learning & Relaxed Pace** | **12 – 15 Hours** | Protita SQL query, transaction, error handling ar interview topic deeply bujhe practice kore sesh kora. |

### Phase-wise Time Breakdown

| Phase | Kaj | Focused Time | Deep Learning Time |
| :--- | :--- | :---: | :---: |
| **Phase 1** | Setup, Packages, Env, Config & TypeScript Fix | 45 min | 1 hr |
| **Phase 2** | PostgreSQL (NeonDB) Setup & 3 Tables Schema + Constraints | 45 min | 1.5 hr |
| **Phase 3** | Core Infrastructure (`AppError`, Error Middleware, Zod Validator, Auth/Role Middleware, Types) | 1 hr | 1.5 hr |
| **Phase 4** | Auth Module (`signup`, `login`) + Test | 1 hr | 1.5 hr |
| **Phase 5** | Events Module (5 Endpoints: Create, Get All + Search, Get One, Dynamic Patch + Seat Math, Delete + Confirmed Check) | 2 hr | 3 hr |
| **Phase 6** | Bookings Module (3 Endpoints: Book with Transaction, Get Own Bookings, Cancel with Transaction) | 1.5 hr | 2.5 hr |
| **Phase 7** | Full Edge-Case Testing (Postman/Thunder Client) + Bug Fixes | 1 hr | 1.5 hr |
| **Phase 8** | Deployment (Render/Vercel/Railway) + README + `.env.example` + Interview Video | 1.5 hr | 2 hr |
| **Total** | **A to Z Complete** | **~9.5 hrs** | **~14.5 hrs** |

---

## 🗺️ Step-by-Step A to Z Implementation Plan

> [!TIP]
> **Git Commit Strategy:** [README.md](file:///c:/Projects/eventhive-backend/README.md#L517) te bola ache **minimum 10-ta meaningful commit** thakte hobe. Protita phase sesh kore niche deya commit message-gulo diye commit korle easily 12–15 ta clean commit hoye jabe!

```mermaid
flowchart LR
    P1["Phase 1: Setup & Config"] --> P2["Phase 2: DB Schema"]
    P2 --> P3["Phase 3: Core Middlewares"]
    P3 --> P4["Phase 4: Auth Module"]
    P4 --> P5["Phase 5: Events Module"]
    P5 --> P6["Phase 6: Bookings Module"]
    P6 --> P7["Phase 7: Edge-Case Testing"]
    P7 --> P8["Phase 8: Deploy, Docs & Video"]
```

---

### 📦 Phase 1: Project Setup, Config & Folder Structure (45 min)

**Ki ki korba:**
1. Required packages install koro:
   ```bash
   npm install pg bcrypt jsonwebtoken dotenv zod cors
   npm install -D @types/pg @types/bcrypt @types/jsonwebtoken @types/cors
   ```
2. [tsconfig.json](file:///c:/Projects/eventhive-backend/tsconfig.json) clean koro jeno `npm run build` (`tsc`) error chara run hoy ar `"strict": true` thake.
3. [package.json](file:///c:/Projects/eventhive-backend/package.json) e scripts add koro:
   - `"dev": "tsx watch src/server.ts"`
   - `"build": "tsc"`
   - `"start": "node dist/server.js"`
4. `.env` ar `.env.example` check/create koro ei 4-ta variable diye:
   - `PORT=5000`
   - `DATABASE_URL=postgresql://...`
   - `JWT_SECRET=your_super_secret_key`
   - `JWT_EXPIRES_IN=7d`
   *(Make sure `.env` `.gitignore`-e ache jeno secret GitHub-e push na hoy!)*
5. `src/config/env.ts` (ba [src/config/index.ts](file:///c:/Projects/eventhive-backend/src/config/index.ts)) fix koro:
   - `PROT` typo -> `PORT`
   - `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` load koro (missing thakle startup-e clear error throw koro).
6. `src/app.ts` ar [src/server.ts](file:///c:/Projects/eventhive-backend/src/server.ts) alada koro:
   - `src/app.ts`: `express.json()`, `cors()`, health check route `GET /`, API routes mount (`/api/v1/auth`, `/api/v1/events`, `/api/v1/bookings`), 404 Not Found handler, ar global error handler.
   - `src/server.ts`: `initDB()` run kore `app.listen(port)`.

- **✅ Commit #1:** `chore: configure typescript, dependencies, env config, and app/server split`

---

### 🗄️ Phase 2: PostgreSQL Database & Schema Setup (45 min)

**Ki ki korba:**
1. **NeonDB** (recommended — free & fast) ba Supabase/Aiven e PostgreSQL database create kore `DATABASE_URL` `.env`-e boshao.
2. `src/config/db.ts` banao:
   - `pg` theke `Pool` create koro (`connectionString: config.databaseUrl`, cloud DB hole `ssl: { rejectUnauthorized: false }` ba `?sslmode=require`).
   - `initDB()` function lekho jeita server start howar somoy `CREATE TABLE IF NOT EXISTS` diye 3-ta table create korbe (strict DB-level constraints shoho!):

   **Table 1: `users`**
   - `id SERIAL PRIMARY KEY`
   - `name VARCHAR(255) NOT NULL`
   - `email VARCHAR(255) UNIQUE NOT NULL`
   - `password TEXT NOT NULL`
   - `role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer'))`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

   **Table 2: `events`**
   - `id SERIAL PRIMARY KEY`
   - `title VARCHAR(255) NOT NULL`
   - `description TEXT NOT NULL`
   - `category VARCHAR(100) NOT NULL`
   - `date TIMESTAMPTZ NOT NULL`
   - `location VARCHAR(255) NOT NULL`
   - `total_seats INTEGER NOT NULL CHECK (total_seats > 0)`
   - `available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats)`
   - `price NUMERIC(10, 2) NOT NULL CHECK (price >= 0)`
   - `organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

   **Table 3: `bookings`**
   - `id SERIAL PRIMARY KEY`
   - `event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE` *(cancelled bookings cascade-delete hoye jabe event delete korle!)*
   - `attendee_id INTEGER NOT NULL REFERENCES users(id)`
   - `tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0)`
   - `total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0)`
   - `status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled'))`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

   > 💡 **Pro Tip:** PostgreSQL-e `NUMERIC(10, 2)` `pg` driver diye query korle automatic `"1500.00"` string hisebe ase — jeita [README.md](file:///c:/Projects/eventhive-backend/README.md#L194) er response example (`"price": "1500.00"`, `"total_price": "3000.00"`) er sathe 100% match kore!

- **✅ Commit #2:** `feat(db): setup pg connection pool and initialize users, events, bookings schema`

---

### 🛡️ Phase 3: Core Utilities, Types & Middlewares (1 hr)

Ei layer-ta ekbar strong kore banale porer 3-ta module khub fast ar bug-free hobe!

**Ki ki file banaba:**
1. **`src/types/express.d.ts`** — Express `Request` extend koro strict mode-er jonno:
   ```ts
   declare global {
     namespace Express {
       interface Request {
         user?: {
           id: number;
           role: "attendee" | "organizer";
         };
       }
     }
   }
   ```
2. **`src/utils/AppError.ts`** — Custom error class:
   - Properties: `statusCode: number`, `message: string`, `errors?: { field: string; message: string }[]`.
3. **`src/utils/sendResponse.ts`** — Helper function jeno sob success response consistent hoy:
   - `{ success: true, message, data }`.
4. **`src/middleware/validate.middleware.ts`** — Zod validation middleware:
   - Request `body` / `params` / `query` validate korbe.
   - Fail korle `400` response:
     ```json
     {
       "success": false,
       "message": "Validation Error",
       "errors": [{ "field": "email", "message": "Invalid email address" }]
     }
     ```
5. **`src/middleware/auth.middleware.ts`** — 2-ta middleware:
   - `authenticate`:
     - `req.headers.authorization` check korbe.
     - **CRITICAL:** Dui format-i accept korte hobe:
       1. `Bearer <JWT_TOKEN>`
       2. `<JWT_TOKEN>` (without Bearer prefix)
     - Missing / malformed / expired / invalid token -> `401 Unauthorized`.
     - Verify kore `req.user = { id: decoded.id, role: decoded.role }` set korbe.
   - `authorize(...roles: Array<"attendee" | "organizer">)`:
     - `req.user` na thakle `401`.
     - `req.user.role` allowed list-e na thakle `403 Forbidden`.
6. **`src/middleware/error.middleware.ts`** — Centralized 4-param error handler `(err, req, res, next)`:
   - `AppError` handle korbe (`err.statusCode`, `err.message`, `err.errors`).
   - `ZodError` handle korbe (`400`, formatted `errors` array).
   - PostgreSQL error codes handle korbe safely (raw SQL leak na kore!):
     - `23505` (unique violation) -> `409 Conflict`
     - `22P02` (invalid text/integer syntax) -> `400 Bad Request`
     - `23514` (check constraint violation) -> `400 Bad Request`
   - Invalid JSON syntax error (`SyntaxError` from `express.json()`) -> `400 Bad Request`.
   - Unknown error -> `500 Internal Server Error` with generic message `"Internal server error"` (NO stack trace!).
7. **`src/middleware/notFound.middleware.ts`** — Unknown route hole `404` JSON response.

- **✅ Commit #3:** `feat(core): add AppError, response helper, and centralized error middleware`
- **✅ Commit #4:** `feat(auth): implement JWT authentication, RBAC middleware, and Express Request types`

---

### 🔐 Phase 4: Authentication Module — 2 Endpoints (1 hr)

**Folder:** `src/modules/auth/`
- `auth.validation.ts` (Zod schemas)
- `auth.service.ts` (business logic + raw SQL)
- `auth.controller.ts` (req/res handling)
- `auth.route.ts` (router)

#### Endpoint 1: `POST /api/v1/auth/signup` (Public)
- **Validation (`400`):** `name` (non-empty string), `email` (valid email, trim & lowercase recommended), `password` (non-empty / min length e.g. 6), `role` (optional, default `'attendee'`, shudhu `'attendee'` or `'organizer'` allowed).
- **Logic:**
  1. Check email already exists kina (`SELECT id FROM users WHERE email = $1`) -> thakle `409 Conflict`.
  2. `bcrypt.hash(password, 10)` (salt rounds 8–12).
  3. `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at`.
  4. **Never return `password`!**
- **Response:** `201 Created` with `"User registered successfully"`.

#### Endpoint 2: `POST /api/v1/auth/login` (Public)
- **Validation (`400`):** `email`, `password` required.
- **Logic:**
  1. User khujo: `SELECT id, name, email, password, role FROM users WHERE email = $1`.
  2. User na pele **OR** `bcrypt.compare(password, user.password)` false hole -> `401 Unauthorized` with the **EXACT SAME message** (e.g., `"Invalid email or password"`).
  3. JWT sign koro exact payload diye: `{ id: user.id, role: user.role }`, `expiresIn: config.jwtExpiresIn`.
- **Response:** `200 OK` with `"Login successful"` and:
  ```json
  {
    "token": "...",
    "user": { "id": 1, "name": "...", "email": "...", "role": "..." }
  }
  ```

- **✅ Commit #5:** `feat(auth): implement user signup and login endpoints with bcrypt and JWT`

---

### 🎪 Phase 5: Events Module — 5 Endpoints (2 hr)

**Folder:** `src/modules/event/`
- `event.validation.ts`
- `event.service.ts`
- `event.controller.ts`
- `event.route.ts`

> ⚠️ **Golden Rule for `:id` Routes:**
> 1. Prothome `:id` positive integer kina check koro — na hole `400 Bad Request` (e.g. `/events/abc` or `/events/-1`).
> 2. Tarpor DB-te resource ache kina check koro — na pele `404 Not Found`.
> 3. Tarpor ownership/permission check koro — owner na hole `403 Forbidden`.
> *(Ei order-ta vul korle automated test fail korbe!)*

#### Endpoint 3: `POST /api/v1/events` (Protected: `organizer` only)
- **Middleware:** `authenticate`, `authorize("organizer")`, `validate(createEventSchema)`
- **Validation (`400`):**
  - `title`, `description`, `category`, `location`: non-empty string
  - `date`: valid ISO date string
  - `total_seats`: positive integer (`> 0`)
  - `price`: number `>= 0`
- **Logic:**
  - `organizer_id = req.user!.id` (NEVER from `req.body`!)
  - `available_seats = total_seats`
  - `INSERT INTO events (...) VALUES (...) RETURNING *`
- **Response:** `201 Created`, `"Event created successfully"`.

#### Endpoint 4: `GET /api/v1/events` (Public, optional `?search=`)
- **Logic:**
  - `search` query param thakle (non-empty):
    ```sql
    SELECT * FROM events
    WHERE title ILIKE $1 OR description ILIKE $1
    ORDER BY created_at DESC
    ```
    Parameter: `['%' + search + '%']`
  - Na thakle:
    ```sql
    SELECT * FROM events ORDER BY created_at DESC
    ```
  - Empty hole `200 OK` with `"data": []`.
- **Response:** `200 OK`, `"Events retrieved successfully"`.

#### Endpoint 5: `GET /api/v1/events/:id` (Public)
- **Logic:**
  - `:id` validate (`400`).
  - `JOIN` query (ba 2-ta separate query) kore event + `organizer: { id, name, email }` fetch koro.
  - Event na pele `404 Not Found`.
  - Exact response structure check koro: `organizer_id` o thakbe, abar nested `organizer: { id, name, email }` o thakbe (`password` ba `role` organizer object-e deyar dorkar nei, README-te `id`, `name`, `email` ache).
- **Response:** `200 OK`, `"Event retrieved successfully"`.

#### Endpoint 6: `PATCH /api/v1/events/:id` (Protected: owner `organizer`)
- **Middleware:** `authenticate`, `authorize("organizer")` *(Wait: README says "Protected (`organizer` role who created the event; any other user gets `403`)" — note also auth rule: "For endpoints that use a resource id (`:id`), check that the resource exists first (`404`), then check ownership/permission (`403`)". So route-e shudhu `authenticate` diye, service-e age `404` check kore tarpor `event.organizer_id !== req.user.id || req.user.role !== 'organizer'` -> `403` dile `404` before `403` rule-ta 100% pass korbe!)*
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.
- **Validation (`400`):** Empty body hole ba kono valid updatable field na thakle `400`. Protita provided field valid type/constraint hote hobe (`total_seats > 0`, `price >= 0`).
- **Business Rule (Seat Adjustment — VERY IMPORTANT!):**
  - Jodi `total_seats` update korar request ase:
    1. Count sold tickets:
       ```sql
       SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
       ```
    2. `new_available_seats = new_total_seats - sold`
    3. Jodi `new_available_seats < 0` hoy -> throw `AppError(400, "Total seats cannot be less than already booked tickets")`.
    4. Dynamically `available_seats` o `SET` clause-e add koro!
  - Jodi `total_seats` request-e na thake -> `available_seats` touch korba na.
  - `price` change korle existing bookings-er `total_price` change hobe na.
- **Dynamic Parameterized `UPDATE`:**
  - Shudhu provided fields niye `SET field1 = $1, field2 = $2, updated_at = NOW() WHERE id = $N RETURNING *` build koro (whitelist array diye column names verify korba jeno SQL injection zero chance thake).
- **Response:** `200 OK`, `"Event updated successfully"`.

#### Endpoint 7: `DELETE /api/v1/events/:id` (Protected: owner `organizer`)
- **Logic:**
  1. `:id` validate (`400`).
  2. Event khujo -> na pele `404`.
  3. Ownership check (`event.organizer_id !== req.user.id`) -> `403`.
  4. Confirmed booking check:
     ```sql
     SELECT COUNT(*)::int AS count
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'
     ```
     Jodi `count > 0` -> throw `AppError(400, "Cannot delete event with confirmed bookings")`.
  5. Otherwise `DELETE FROM events WHERE id = $1` (DB-er `ON DELETE CASCADE` automatic sob `cancelled` bookings delete kore dibe!).
- **Response:** `200 OK`, `"Event deleted successfully"`, `"data": null`.

- **✅ Commit #6:** `feat(event): implement create, list/search, and single event endpoints`
- **✅ Commit #7:** `feat(event): implement dynamic event update with seat recalculation and safe delete`

---

### 🎟️ Phase 6: Bookings Module — 3 Endpoints (1.5 hr)

**Folder:** `src/modules/booking/`
- `booking.validation.ts`
- `booking.service.ts`
- `booking.controller.ts`
- `booking.route.ts`

#### Endpoint 8: `POST /api/v1/bookings` (Protected: `attendee` or `organizer`)
- **Validation (`400`):** `event_id` (positive int), `tickets_booked` (positive int `>= 1`).
- **Business Logic (Use PostgreSQL Transaction `BEGIN` ... `COMMIT` / `ROLLBACK`!):**
  1. `const client = await pool.connect(); await client.query("BEGIN");`
  2. Event lock kore fetch koro: `SELECT * FROM events WHERE id = $1 FOR UPDATE`.
  3. Event na pele -> `404 Not Found`.
  4. `event.organizer_id === req.user.id` hole -> `403 Forbidden` ("Organizers cannot book tickets for their own events").
  5. `new Date(event.date) <= new Date()` hole -> `400 Bad Request` ("Cannot book tickets for an event that has already passed").
  6. `event.available_seats < tickets_booked` hole -> `400 Bad Request` ("Insufficient available seats for this event").
  7. `total_price = Number(event.price) * tickets_booked` (formatted to 2 decimal places or stored directly into `NUMERIC(10,2)`).
  8. Event update:
     ```sql
     UPDATE events
     SET available_seats = available_seats - $1, updated_at = NOW()
     WHERE id = $2
     ```
  9. Booking insert:
     ```sql
     INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1, $2, $3, $4, 'confirmed')
     RETURNING *
     ```
  10. `COMMIT`, `client.release()`. (Any error hole `ROLLBACK` + `client.release()` in `finally`!)
- **Response:** `201 Created`, `"Tickets booked successfully"`.

#### Endpoint 9: `GET /api/v1/bookings` (Protected: any authenticated user)
- **Logic:**
  - `req.user.id` er sob bookings fetch koro, `ORDER BY b.created_at DESC`.
  - Nested `event` object attach koro exact ei fields diye:
    ```json
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "...",
        "date": "...",
        "location": "..."
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "..."
    }
    ```
  - Empty hole `200 OK` with `"data": []`.
- **Response:** `200 OK`, `"Bookings retrieved successfully"`.

#### Endpoint 10: `PATCH /api/v1/bookings/:id/cancel` (Protected: booking owner)
- **Business Logic (Use PostgreSQL Transaction!):**
  1. `:id` validate (`400`).
  2. `BEGIN` transaction.
  3. Booking + Event date fetch koro (`FOR UPDATE`):
     ```sql
     SELECT b.*, e.date AS event_date
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.id = $1
     FOR UPDATE OF b
     ```
  4. Booking na pele -> `404 Not Found`.
  5. `booking.attendee_id !== req.user.id` -> `403 Forbidden`.
  6. `booking.status === 'cancelled'` -> `409 Conflict` ("Booking is already cancelled").
  7. `new Date(booking.event_date) <= new Date()` -> `400 Bad Request` ("Cannot cancel booking after the event has started").
  8. Booking status update:
     ```sql
     UPDATE bookings
     SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1
     RETURNING *
     ```
  9. Event seats restore:
     ```sql
     UPDATE events
     SET available_seats = available_seats + $1, updated_at = NOW()
     WHERE id = $2
     ```
  10. `COMMIT` + `client.release()`.
- **Response:** `200 OK`, `"Booking cancelled successfully"`.

- **✅ Commit #8:** `feat(booking): implement ticket booking with transaction and seat inventory validation`
- **✅ Commit #9:** `feat(booking): implement user booking history and booking cancellation with seat restore`

---

### 🧪 Phase 7: End-to-End & Edge-Case Testing (1 hr)

Postman / Thunder Client / REST Client diye ei **Full Test Checklist** 100% verify korba:

| # | Test Scenario | Expected Status |
| :---: | :--- | :---: |
| 1 | Signup `organizer` & `attendee` (omit role -> defaults to `attendee`) | `201` |
| 2 | Signup duplicate email | `409` |
| 3 | Signup invalid role (e.g. `admin`) / missing fields | `400` |
| 4 | Login valid credentials -> check `token` & `user` (no `password`!) | `200` |
| 5 | Login wrong email & wrong password -> **same error message** | `401` |
| 6 | Protected route with `Bearer <token>` AND raw `<token>` (both work!) | `200`/`201` |
| 7 | Protected route with missing/expired/broken token | `401` |
| 8 | `attendee` tries `POST /api/v1/events` | `403` |
| 9 | `organizer` creates event -> `available_seats === total_seats` | `201` |
| 10 | `GET /api/v1/events` & `GET /api/v1/events?search=typescript` (case-insensitive) | `200` |
| 11 | `GET /api/v1/events/:id` -> nested `organizer` object present; invalid id -> `400`; missing id -> `404` | `200`/`400`/`404` |
| 12 | `PATCH /api/v1/events/:id` by non-owner -> `403`; non-existent id -> `404`; empty body -> `400` | `403`/`404`/`400` |
| 13 | Book 5 tickets -> `available_seats` drops by 5, `total_price = price * 5` | `201` |
| 14 | Organizer tries booking OWN event -> `403` | `403` |
| 15 | Organizer books ANOTHER organizer's event -> `201` | `201` |
| 16 | Book more than `available_seats` or past event -> `400` | `400` |
| 17 | `PATCH /api/v1/events/:id` reducing `total_seats` below sold tickets -> `400`; increasing -> `available_seats = new_total - sold` | `400`/`200` |
| 18 | `DELETE /api/v1/events/:id` while confirmed booking exists -> `400` | `400` |
| 19 | `GET /api/v1/bookings` -> returns only logged-in user's bookings with nested `event` | `200` |
| 20 | `PATCH /api/v1/bookings/:id/cancel` by wrong user -> `403`; by owner -> `200` & seats restored; cancel again -> `409`; past event -> `400` | `403`/`200`/`409`/`400` |
| 21 | Now `DELETE /api/v1/events/:id` (only cancelled bookings left) -> `200` with `data: null` (cancelled bookings cascade deleted!) | `200` |
| 22 | `npm run build` passes with **0 TypeScript errors** (`strict: true`) | Exit 0 |

- **✅ Commit #10:** `fix: handle edge cases and verify strict TypeScript build`

---

### 🚀 Phase 8: Deployment, Docs & Interview Video (1.5 hr)

1. **Deploy Backend:**
   - **Render** (Web Service) or **Railway** or **Vercel**:
     - Build Command: `npm install && npm run build`
     - Start Command: `npm start`
     - Add Environment Variables: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`
   - Live URL diye 2–3 ta request test kore sure hoye nao (e.g. signup, login, get events).
2. **`.env.example` Create Koro:**
   ```env
   PORT=5000
   DATABASE_URL=postgresql://username:password@host:5432/eventhive?sslmode=require
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=7d
   ```
3. **Interview Video Record Koro (Any 2 Questions, 2–4 min each):**
   - Easiest & strongest 2 questions to pick (karon tumi nijeke egulo code korba):
     - **Q1: JWT Authentication Flow** (Stateless auth, header.payload.signature, `Authorization` header extraction, `jwt.verify`, attaching `req.user`)
     - **Q3: SQL Injection & Parameterized Queries** (`' OR '1'='1` attack kivabe hoy vs `$1, $2` diye PostgreSQL query structure ar data alada kore kivabe prevent kore)
     - *(Alternative strong pick: **Q2 RBAC** or **Q5 Centralized Error Handling** — Express 5 auto-async forwarding + 4-param `(err, req, res, next)`!)*
   - Landscape mode, well-lit quiet room, face visible, natural explanation (script dekhe porba na!).
   - Upload to **YouTube (Unlisted)** or **Google Drive (Anyone with the link)**.
4. **`README.md` Update Koro:**
   - Project overview, tech stack, **Live Deployment URL**, **Interview Video Link**, local setup instructions, `.env.example` details, and full API documentation.
5. **Final Incognito Check:**
   - Incognito browser-e open kore check koro:
     - ✅ GitHub Repo (Public, 10+ meaningful commits)
     - ✅ Live API URL working
     - ✅ Interview Video public/accessible

- **✅ Commit #11:** `docs: add .env.example and update README with live link, setup, and API docs`
- **✅ Commit #12:** `docs: add interview video link to README`
