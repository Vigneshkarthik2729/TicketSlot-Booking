# TokenBook — Ticket Booking + Wallet + Admin

Full-stack token-wallet ticket booking system.

| Layer | Stack |
|-------|--------|
| Frontend | React (Vite), Tailwind CSS, React Router, Socket.IO client |
| Backend | Node.js, Express, Mongoose, JWT, Socket.IO, node-cron |
| Database | MongoDB (Atlas recommended for transactions) |

---

## Setup steps

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (replica set) **or** local Mongo with replica set  
  Multi-document transactions require a replica set.

### 1. Clone & install

```bash
cd TokenBooking

cd server
npm install

cd ../client
npm install
```

### 2. Backend environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | Atlas connection string |
| `MONGO_MEMORY` | `false` for Atlas; `true` only for ephemeral local demo |
| `JWT_SECRET` | Strong random secret |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `RESERVATION_TTL_MINUTES` | Seat hold duration (default `5`) |
| `CLIENT_ORIGIN` | Comma-separated frontend origins (CORS) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Bootstrap admin on first start |
| `PORT` | Default `5000` |

### 3. Frontend environment

```bash
cd client
cp .env.example .env
```

| Variable | Local example | Deployed API example |
|----------|---------------|----------------------|
| `VITE_API_URL` | `http://localhost:5000/api` | `https://<your-api>.onrender.com/api` |
| `VITE_SOCKET_URL` | `http://localhost:5000` | `https://<your-api>.onrender.com` |

### 4. Run

Terminal 1 — API:

```bash
cd server
npm run dev
# or: npm start
```

Terminal 2 — UI:

```bash
cd client
npm run dev
```

- App: http://localhost:5173  
- Health: http://localhost:5000/health  
- Default admin (from `.env`): `admin@tokenbook.com` / value of `ADMIN_PASSWORD`

### 5. Postman

Import from `docs/`:

1. `TokenBook.postman_collection.json`
2. `TokenBook.postman_environment.local.json` (or `.render.json`)

Select the environment in Postman, then run **Admin Login → Create event → Bulk seats → Signup → Add money → Reserve → Confirm**.

See [docs/README.md](docs/README.md) for the full request order.

### 6. Deploy notes (Render + Vercel)

See **[docs/DEPLOY.md](docs/DEPLOY.md)** for the full checklist.

Quick checks:

1. https://ticketslot-booking.onrender.com/health must return JSON (not 404).
2. On Vercel set `VITE_API_URL` + `VITE_SOCKET_URL` and **redeploy**.
3. On Render set `CLIENT_ORIGIN` to include your Vercel URL (or `*`).

---

## Design decisions

1. **Money in integer paise**  
   Balances, seat prices, and booking amounts are stored as integers (₹1 = 100 paise). APIs accept rupees and convert via `toPaise`; responses expose `{ paise, rupees }`.

2. **Reserve → Confirm booking**  
   Users hold seats (`RESERVED` + `reservedUntil`) for N minutes, then confirm. Confirmation runs in a **MongoDB transaction**: validate reservation → debit wallet → create booking → mark seats `BOOKED`. Failure aborts everything.

3. **Atomic wallet debit**  
   Debits use `findOneAndUpdate({ walletBalance: { $gte: amount } }, { $inc: -amount })` so balance cannot go negative under concurrency.

4. **Every wallet change has a ledger row**  
   `WalletTransaction` records `CREDIT` / `DEBIT` / `REFUND` with `balanceAfter`.

5. **Expired holds via cron**  
   Every minute, seats with `status: RESERVED` and `reservedUntil <= now` return to `AVAILABLE` (clears `reservedBy` / `reservedUntil`).

6. **Role-separated auth**  
   `POST /api/auth/login` is for `user`; `POST /api/admin/login` is for `admin`. JWT + `authorizeAdmin` protect admin routes.

7. **Realtime event list**  
   Admin create/update/delete emits Socket.IO `events:changed` so the public events page updates live.

8. **MVC + service layer**  
   Controllers stay thin; business rules live in `services/`. No separate repository layer.

9. **Public vs admin events**  
   Guests only see `PUBLISHED` events. Admins can list all with `?all=true`.

10. **Admin refund is CAS-safe**  
    Cancel+refund updates booking only if still `CONFIRMED` + `PAID`, then credits wallet and frees seats in one transaction.

---

## Assumptions

1. MongoDB is a **replica set** (Atlas free tier is fine). Transactions will fail on a standalone `mongod` without replica set config.
2. **Wallet top-up** (`POST /api/wallet/add`) is a demo credit — there is no real payment gateway.
3. Seat maps are created by **admin bulk create**; events without seats cannot be booked.
4. Reservation TTL defaults to **5 minutes** unless `RESERVATION_TTL_MINUTES` is set.
5. Only **admins** can cancel/refund bookings; users cannot self-cancel via API.
6. Frontend and backend may run on different hosts; CORS must list the frontend origin(s).
7. First server boot creates an admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if none exists.
8. Image URLs on events are trusted strings (no file upload service).
9. Socket.IO uses the same host as the API; free Render instances may sleep and delay the first request.
10. `TRANSFER` wallet type exists in the schema but is unused in current flows.

---

## Project structure

```
TokenBooking/
├── client/                 # React + Vite UI
├── server/                 # Express API
│   ├── config/
│   ├── controllers/
│   ├── jobs/               # Reservation cleanup cron
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validations/
│   ├── socket.js
│   ├── app.js
│   └── server.js
├── docs/
│   └── TokenBook.postman_collection.json
├── render.yaml
└── README.md
```

---

## Quick smoke flow

1. Admin login → create **PUBLISHED** event → bulk-create seats  
2. User signup → wallet top-up → select seats → reserve → confirm  
3. Admin → bookings → refund if needed  

---

## License

ISC
