# SwiftParcel – Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks · Open-Book Practical Examination · **Set A**

| | |
|---|---|
| Student ID | 24DCS076 |
| Department | DCSE |
| Batch | A |

SwiftParcel lets customers book and track parcels, lets delivery agents move parcels through their delivery
status and open/close hubs, and serves frequently read data (the hub list) from an in-memory cache.

**Stack:** React 18 (Vite) · React Router · Express 5 · MongoDB with Mongoose · jsonwebtoken · bcrypt · node-cache · Node.js `events`

---

## Folder structure

```
.
├── backend
│   ├── server.js                  # app setup, middleware order, starts server
│   ├── seed.js                    # inserts hubs + an agent account
│   ├── config/                    # db.js (mongoose connect), cache.js (node-cache)
│   ├── models/                    # Customer, Hub, Parcel schemas
│   ├── middleware/                # requestLogger, authGuard, authorize, validateParcel, notFound, errorHandler
│   ├── controllers/               # auth, hub, parcel, admin logic
│   ├── routes/                    # /auth, /hubs, /parcels, /admin routers
│   ├── events/parcelEvents.js     # custom EventEmitter (single shared instance)
│   └── listeners/notificationListener.js
└── frontend
    └── src
        ├── App.jsx                # routes (AgentPanel and AdminPanel lazy loaded)
        ├── api.js                 # API base URL + charge estimate
        ├── context/AuthContext.jsx
        ├── components/            # NavBar, ParcelCard, ProtectedRoute
        └── pages/                 # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel, AdminPanel
```

---

## How to run

### 1. MongoDB setup

Install MongoDB Community Server (or use an Atlas cluster) and make sure it is running.

```bash
# macOS (Homebrew)
brew services start mongodb-community
# check it is up
mongosh --eval "db.runCommand({ ping: 1 })"
```

The database `swiftparcel` and the collections `customers`, `hubs` and `parcels` are created automatically by Mongoose.

### 2. Backend

```bash
cd backend
cp .env.example .env        # then set your own JWT_SECRET (and MONGO_URI if using Atlas)
npm install
npm run seed                # 4 hubs (Surat is non-operational) + agent and admin accounts
npm start                   # same as: node server.js  ->  http://localhost:4000
```

`.env` variables: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (allowed frontend origins for CORS, comma separated:
the Vite dev server on 5173 and `vite preview` on 4173).

### 3. Frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:4000/api/v1
npm install
npm run dev                 # http://localhost:5173
# production build (used for the bundle-size evidence)
npm run build && npm run preview   # http://localhost:4173
```

### Test accounts

| Role | Email | Password |
|---|---|---|
| Agent | agent@swiftparcel.in | agent123 (created by `npm run seed`) |
| Admin | admin@swiftparcel.in | admin123 (created by `npm run seed`) |
| Customer | register from the "Create account" tab | – |

The register endpoint always creates a `customer`. Agent and admin accounts are only created directly in MongoDB
(seed script). See **Role-based access control** below for what each role can do.
The seed script upserts by name/email, so running it again never changes hub `_id`s that parcels refer to.

---

## API endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Register a customer (bcrypt hash, role always customer) |
| POST | /auth/login | Public | Verify password, return JWT `{ id, role }` valid for 1h |
| GET | /hubs | Public | List hubs (cached 60s, `X-Cache: HIT/MISS`) |
| PATCH | /hubs/:id | Agent, Admin | Toggle `isOperational`, clears hub cache |
| POST | /parcels | Customer | Book a parcel (server calculates charge + trackingId) |
| GET | /parcels/my | Customer | Logged-in customer's parcels, newest first |
| PATCH | /parcels/:id/cancel | Owner only | Cancel own parcel (only while `booked`) |
| PATCH | /parcels/:id/status | Agent, Admin | Move parcel to the next status |
| GET | /parcels | Agent, Admin | Recent parcels for the agent panel (extra) |
| POST | /hubs | Admin | Create a hub, clears hub cache (extra) |
| GET | /admin/stats | Admin | Parcels by status, revenue, users by role, hub counts (extra) |
| GET | /admin/users | Admin | List all users, never includes password (extra) |
| PATCH | /admin/users/:id/role | Admin | Change a user's role, not allowed on yourself (extra) |

### Role-based access control

Roles are hierarchical: **customer < agent < admin**. A higher staff role gets every permission of the role below it
plus its own; customer actions are tied to the customer's own account, so staff cannot book parcels.

| Permission | Customer | Agent | Admin |
|---|:-:|:-:|:-:|
| Register, log in, view hubs | ✓ | ✓ | ✓ |
| Book parcels, view own parcels, cancel own booked parcel | ✓ | – | – |
| View all parcels, move parcel to next status | – | ✓ | ✓ |
| Open / close a hub | – | ✓ | ✓ |
| Create a hub | – | – | ✓ |
| View system stats | – | – | ✓ |
| View users and change any user's role (except own) | – | – | ✓ |

Enforced twice: on the server with `authGuard` + `authorize(...roles)` on every route (the real security), and in
React with `<ProtectedRoute roles={[...]}>`, which sends a user to their own home page (`/my-parcels`, `/agent`, `/admin`)
if they open a page their role cannot use.

Middleware order in `server.js`: `requestLogger → cors → express.json() → routers → notFound (404) → errorHandler`.

Error format everywhere: `{ "success": false, "message": "..." }` (validation errors also include `errors: [...]`).

| Situation | Status |
|---|---|
| Missing / invalid / expired token | 401 |
| Wrong role, or cancelling someone else's parcel | 403 |
| Invalid body (validateParcel), Mongoose `ValidationError`, invalid ObjectId (`CastError`), closed hub, skipped status | 400 |
| Duplicate email (Mongo error code 11000) | 409 |
| Unknown route / parcel / hub not found | 404 |

### Richardson Maturity Model

The API reaches **Level 2**. It uses separate resource URIs (`/hubs`, `/parcels/:id`) and the correct HTTP verbs
(GET to read, POST to create, PATCH to update) with meaningful status codes (201, 400, 401, 403, 404, 409); it does
not return hypermedia links (HATEOAS), so it is not Level 3.

---

## Task 2 – Lazy loading: bundle size

`AgentPanel` is loaded with `React.lazy(() => import('./pages/AgentPanel'))` inside
`<Suspense fallback="Loading agent tools...">` (the admin-only `AdminPanel` is split the same way).

Output of `npm run build` (Vite 6):

| Build | Main JS bundle (`index-*.js`) | gzip |
|---|---|---|
| Before lazy loading (panels imported normally) | 195.99 kB | 62.12 kB |
| After `React.lazy` + `Suspense` | 188.27 kB | 60.86 kB |

```
dist/index.html                       0.66 kB │ gzip:  0.37 kB
dist/assets/index-DFXtbuFs.css       10.37 kB │ gzip:  2.79 kB
dist/assets/AgentPanel-DFCevp9t.js    4.00 kB │ gzip:  1.45 kB
dist/assets/AdminPanel-DLC6k4sE.js    5.12 kB │ gzip:  1.87 kB
dist/assets/index-Cx4L97gv.js       188.27 kB │ gzip: 60.86 kB
```

The main bundle shrinks by 7.7 kB (about 4%), and customers no longer download any staff-only code: `AgentPanel-*.js`
is fetched only when `/agent` is opened. Most of the remaining 188 kB is React, ReactDOM and React Router, so the
saving grows as the staff pages grow. In DevTools → Network (Slow 3G) the `AgentPanel-*.js` request appears only
when `/agent` is opened, and the "Loading agent tools..." fallback is shown while it downloads.

---

## Task 5 – Caching and background work

### (b) GET /api/v1/hubs response times

Local MongoDB, backend on `localhost:4000`. To force a MISS the cache was cleared with `PATCH /hubs/:id` before the request.

| # | X-Cache | Response time |
|---|---|---|
| 1 | MISS | 2.75 ms |
| 2 | MISS | 1.28 ms |
| 3 | MISS | 1.37 ms |
| | **MISS average** | **1.80 ms** |
| 1 | HIT | 0.79 ms |
| 2 | HIT | 0.68 ms |
| 3 | HIT | 0.70 ms |
| | **HIT average** | **0.72 ms** |

A HIT is about 2.5× faster because it is answered straight from process memory, skipping the MongoDB round trip
and document conversion; the gap would be much larger with a remote database (e.g. Atlas) or under peak load.

### (c) Event-driven notification

`POST /parcels` saves the parcel, sends the `201` response and then emits `parcel-booked`. The listener in
`listeners/notificationListener.js` waits 2 seconds (simulated SMS) inside a `try/catch`, so the request never waits
for it and a failure is only logged.

Console output (the POST is logged with its 201 status and 3.50 ms response time, 2 seconds before `[NOTIFY] done`):

```
[NOTIFY] start 2026-12-08T08:31:53.429Z -> demo@test.com | SP187134273075 to Surat
2026-12-08T08:31:53.429Z  POST /api/v1/parcels 201 3.50 ms
[NOTIFY] done  2026-12-08T08:31:55.431Z -> demo@test.com | SP187134273075
```

### (d) Scaling analysis (3 instances behind a load balancer)

1. `node-cache` lives in each process's memory, so 3 instances hold 3 separate copies of `hubs:all`; a `PATCH /hubs/:id` on instance A clears only A's cache, and B and C keep serving the old list for up to 60 s.
2. The `EventEmitter` is also in-process: the event is handled only by the instance that emitted it, and the notification is lost if that instance crashes or restarts during the 2 s job.
3. Replace `node-cache` with **Redis** (one shared cache that every instance reads and invalidates) and the `EventEmitter` with a **message queue** (BullMQ on Redis, RabbitMQ or Kafka) so any worker can process the job and it survives restarts.
4. This makes every instance **stateless** (JWT auth already is), so the load balancer can send any request to any instance and we can add or remove instances freely.
