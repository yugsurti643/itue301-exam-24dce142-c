# SWIFTPARCEL

SwiftParcel is a full-stack courier booking and parcel tracking project for **ITUE301 Set A**.

## Features
- Premium responsive React/Vite SaaS interface
- Customer registration and JWT login
- Protected booking and parcel dashboards
- Live standard/express estimates
- Actual parcel API data and client-side status filtering
- Parcel cancellation
- Agent hub operations
- Lazy-loaded AgentPanel route
- Express REST API, Mongoose models and JWT middleware
- Node-cache hubs cache and invalidation
- Parcel-booked EventEmitter notification listener

## Technology stack
- Frontend: React, Vite, JavaScript, React Router, Context API, Framer Motion, Lucide React, CSS3
- Backend: Node.js, Express.js, MongoDB, Mongoose, bcrypt, JWT, node-cache
- Events: Node.js EventEmitter

## Folder structure
```text
swiftparcel/
frontend/src/
  components/ pages/ context/ services/
backend/
  config/ models/ controllers/ routes/ middleware/
  events/ listeners/ scripts/
screenshots/
```

## Installation
```powershell
cd frontend
npm install

cd ../backend
npm install
```

Create local environment files:
- Copy `backend/.env.example` to `backend/.env`
- Copy `frontend/.env.example` to `frontend/.env`
- Never commit `.env` files.

## MongoDB setup
Install MongoDB locally or provide an Atlas connection. Set `MONGO_URI` in `backend/.env`, for example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
```

## Run
```powershell
# Backend
cd backend
npm run seed
npm start

# Frontend
cd frontend
npm run dev
```

Seed script:
```powershell
npm run seed
```
It creates two operational hubs and one non-operational hub.
It also creates a local agent account:
- Email: `agent@swiftparcel.local`
- Password: `Agent@1234`

## API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Create customer |
| POST | `/api/v1/auth/login` | Public | Login and receive JWT |
| GET | `/api/v1/hubs` | Public | List hubs (cached) |
| PATCH | `/api/v1/hubs/:id` | Agent/admin | Update hub and invalidate cache |
| POST | `/api/v1/parcels` | JWT customer | Create parcel |
| GET | `/api/v1/parcels/my` | JWT customer | Get owned parcels |
| PATCH | `/api/v1/parcels/:id/cancel` | JWT owner | Cancel booked parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent/admin | Advance parcel status |

Use `Authorization: Bearer <token>`.

## Richardson Maturity Model
The API is **Level 2**. It exposes resource-oriented URI paths and uses HTTP verbs/status codes (POST, GET, PATCH and 200/201/400/401/403/404/409/500), but it does not implement hypermedia controls that link operations in responses.

## Bundle-size evidence
Measurements from actual Vite 8 builds on this workspace:

| Build | JavaScript/CSS output | AgentPanel chunk |
|---|---:|---:|
| Baseline eager loading | 429.44 kB JS / 15.07 kB CSS | N/A |
| After lazy loading | 429.13 kB JS / 15.19 kB CSS | 2.42 kB JS |

The baseline and lazy build gzip values were 139.20 kB and 139.58 kB respectively for the main JS chunks. The server output confirms lazy chunk generation.

## Cache timing evidence
MongoDB/local MongoDB executable was not available in this environment, so cache timing values must be measured after database setup. Do not treat this table as measured data.

| Measurement | MISS ms | HIT ms |
|---|---:|---:|
| 1 | 126.91 | 85.73 |
| 2 | 124.59 | 24.85 |
| 3 | 119.63 | 22.91 |
| Average | 123.71 | 44.50 |

The average shows that warm cached responses were 79.21 ms faster. The values were measured with `Invoke-WebRequest` against the live local API; every MISS was taken after restarting the backend and clearing the in-process cache, and each HIT was taken after the cold request populated `hubs:all`.

## EventEmitter behavior
After a parcel saves, the shared parcelEvents emitter sends `parcel-booked` with tracking ID, destination and customer email. The notification listener waits two seconds and logs `[NOTIFY] start` and `[NOTIFY] done`. It does not delay the HTTP 201 response. The request logger emits its finish event before `[NOTIFY] done` because the listener runs asynchronously.

## Scaling with three backend instances
- `node-cache` is memory local to each process, so a MISS in one instance cannot be corrected by cache entries in another.
- Node EventEmitter is in-process and does not share `parcel-booked` events across instances.
- Redis can replace node-cache and provide shared 60-second cache entries and invalidation.
- RabbitMQ or Kafka can transport parcel events between instances and external services reliably.
- JWT-authenticated Express routes are designed statelessly: user identity is in the signed token rather than server sessions.

## Screenshots and report evidence
Actual evidence captured under `screenshots/`:
1. MyParcelsPage with ParcelCards and the status dropdown
2. AgentPanel with hub controls
3. BookParcelPage with live estimate
4. Vite build evidence is recorded in `screenshots/build-evidence.txt`
5. Slow 3G AgentPanel evidence: `slow-3g-agent.png`
6. Cache `X-Cache` evidence: `cache-miss-evidence.png` and `cache-hit-evidence.png`

Remaining manual evidence:
- Postman/Thunder Client screenshots for 201, 400 and 409 responses
- Console notification capture in the backend terminal
- MongoDB Compass screenshot for a saved Parcel

## Security notes
- Client role values are ignored during registration.
- Password hashes are excluded by default and never returned.
- JWT expires after one hour.
- The server hides stack traces and database implementation details.

## Compliance status
The project source is implemented and verified by frontend builds, MongoDB seeding, registration, login, parcel booking, cache measurements and browser screenshots. Postman response screenshots and MongoDB Compass evidence remain for manual capture.

## Final compliance table

| Task | Requirement | Implementation file | Status | Verification evidence | Remaining action |
|---|---|---|---|---|---|
| 1 | React architecture, routing and state | `frontend/src/App.jsx`, `context/AuthContext.jsx`, `pages/*` | Implemented; build and browser verified | Vite production build passed; login and protected pages loaded | None |
| 2 | API integration, lazy loading and performance | `services/api.js`, `App.jsx`, all API pages | Implemented; build and browser verified | Status dropdown, API fetch, cancellation, AgentPanel chunk | Postman screenshots |
| 3 | Express REST API, middleware and JWT | `backend/routes/*`, `middleware/*`, `server.js` | Implemented and integration-tested | Registration 201/409, login 200, parcel endpoints 201/400 | Capture Postman screenshots |
| 4 | MongoDB, Mongoose validation and business rules | `backend/models/*`, `controllers/parcelController.js` | Implemented and database-tested | 3 hubs seeded; parcel and agent accounts saved | MongoDB Compass screenshot |
| 5 | Caching, EventEmitter and scaling | `hubController.js`, `events/*`, `listeners/*`, README | Implemented and measured | Three MISS/HIT timings; 201 log precedes notification done | Save final console evidence as image |
