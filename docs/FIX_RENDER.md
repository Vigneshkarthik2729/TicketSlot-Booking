# Fix Render 404 (Vercel "Cannot reach API")

## Confirmed problem

```text
GET https://ticketslot-booking.onrender.com/health
→ 404 Not Found  (in ~0.5 seconds)
```

This is **not** free-tier sleep. Sleep hangs 30–60s. A fast 404 means the Express app is **not** what Render is serving (wrong service type, wrong root, or crash on boot).

---

## Do this on Render (copy exactly)

1. Open [Render Dashboard](https://dashboard.render.com) → service **ticketslot-booking**
2. Confirm type is **Web Service** (Node), **not** Static Site
3. **Settings**:

| Field | Value |
|-------|--------|
| Root Directory | *(leave empty)* |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

The repo root `package.json` now runs: `node server/server.js`

4. **Environment** (Environment tab) — must exist:

```
NODE_ENV=production
MONGO_MEMORY=false
MONGO_URI=mongodb+srv://...
JWT_SECRET=some-long-random-string
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@tokenbook.com
ADMIN_PASSWORD=Admin@123
CLIENT_ORIGIN=*
```

5. **Manual Deploy** → **Clear build cache & deploy**
6. Open **Logs**. You must see:

```text
MongoDB connected: ...
Server running on port ...
Socket.IO ready
```

If you see `Failed to start server: ...`, fix that env error and redeploy.

7. Test in browser:

https://ticketslot-booking.onrender.com/health

Expected:

```json
{"success":true,"message":"OK","data":{"uptime":...}}
```

---

## Then Vercel

**Settings → Environment Variables** (+ Redeploy):

```
VITE_API_URL=https://ticketslot-booking.onrender.com/api
VITE_SOCKET_URL=https://ticketslot-booking.onrender.com
```

Root Directory: `client`

---

## After you push these fixes

Commit + push so Render rebuilds with the new root `package.json` / `Procfile`.

Until `/health` returns JSON, the Vercel UI cannot talk to the API.
