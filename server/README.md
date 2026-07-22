# TokenBook API

Express + MongoDB backend for ticket booking, wallet, and admin.

## Setup

```bash
cd server
npm install
cp .env.example .env   # then set MONGO_URI + JWT_SECRET
npm run dev
```

Default admin (auto-seeded on first boot):

- Email: `admin@tokenbook.com`
- Password: `Admin@123`

## Money

All balances and prices are stored as **integer paise** (₹1 = 100).  
API request bodies accept amounts in **rupees**; responses include `{ paise, rupees }`.

## Key flows

1. `POST /api/seats/reserve` — holds seats for 5 minutes  
2. `POST /api/bookings/confirm` — wallet debit + booking inside a MongoDB transaction  
3. Cron every minute releases expired `RESERVED` seats  

## Routes

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/signup` | public |
| POST | `/api/auth/login` | public (user) |
| POST | `/api/admin/login` | public (admin) |
| GET | `/api/events` | public |
| POST/PUT/DELETE | `/api/events` | admin |
| GET | `/api/seats/:eventId` | public |
| POST | `/api/seats/bulk` | admin |
| POST | `/api/seats/reserve` | user |
| POST | `/api/wallet/add` | user |
| GET | `/api/wallet` | user |
| GET | `/api/wallet/history` | user |
| POST | `/api/bookings/confirm` | user |
| GET | `/api/bookings/history` | user |
| GET | `/api/admin/dashboard` | admin |
| GET | `/api/admin/bookings` | admin |
| GET | `/api/admin/transactions` | admin |
| POST | `/api/admin/refund/:bookingId` | admin |
