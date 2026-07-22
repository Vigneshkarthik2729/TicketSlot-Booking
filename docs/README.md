# Postman API collection

## Files

| File | Purpose |
|------|---------|
| `TokenBook.postman_collection.json` | All API requests |
| `TokenBook.postman_environment.local.json` | Local API (`localhost:5000`) |
| `TokenBook.postman_environment.render.json` | Render API |

## Import

1. Open Postman → **Import**
2. Select:
   - `docs/TokenBook.postman_collection.json`
   - `docs/TokenBook.postman_environment.local.json` (and/or the Render env)
3. Top-right: choose environment **TokenBook Local**

## Suggested order

1. **Health** → Health check  
2. **Auth** → Admin Login *(saves `adminToken`)*  
3. **Events** → Create event *(saves `eventId`)*  
4. **Seats** → Bulk create seats  
5. **Seats** → Get seats by event *(saves available `seatId`)*  
6. **Auth** → Signup or User Login *(saves `token`)*  
7. **Wallet** → Add money  
8. **Seats** → Reserve seats  
9. **Bookings** → Confirm booking *(saves `bookingId`)*  
10. **Admin** → Dashboard / List bookings / Refund  

## Endpoints covered

- `POST /auth/signup`, `POST /auth/login`, `POST /admin/login`
- `GET/POST/PUT/DELETE /events`
- `GET /seats/:eventId`, `POST /seats/bulk`, `POST /seats/reserve`
- `POST /wallet/add`, `GET /wallet`, `GET /wallet/history`
- `POST /bookings/confirm`, `GET /bookings/history`
- `GET /admin/dashboard`, `GET /admin/bookings`, `GET /admin/transactions`
- `POST /admin/refund/:bookingId`
- `GET /health`
