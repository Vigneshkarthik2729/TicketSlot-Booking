# Deploy checklist (Vercel frontend + Render API)

## Root cause of "Cannot reach API"

`https://ticketslot-backend.onrender.com/` should return:

```json
{ "success": true, "message": "TokenBook API", ... }
```

That is **not** a sleeping free-tier instance (sleep usually hangs ~30–60s then responds).
A fast **404** means Render is not running this Express app (wrong Root Directory / start command / failed deploy).

---

## 1. Fix Render (required)

### Option A — Root Directory = `server` (recommended)

| Setting | Value |
|---------|--------|
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance | Web Service (Node) |

### Option B — Root Directory = repo root

Use the root `package.json` scripts:

| Setting | Value |
|---------|--------|
| Root Directory | *(empty)* |
| Build Command | `npm run install:server` |
| Start Command | `npm start` |

### Environment variables on Render

```
NODE_ENV=production
MONGO_MEMORY=false
MONGO_URI=<your atlas uri>
JWT_SECRET=<strong secret>
JWT_EXPIRES_IN=7d
RESERVATION_TTL_MINUTES=5
ADMIN_EMAIL=admin@tokenbook.com
ADMIN_PASSWORD=<your password>
CLIENT_ORIGIN=*,https://YOUR-APP.vercel.app,http://localhost:5173
```

`CLIENT_ORIGIN=*` (or any `*.vercel.app`) is allowed by the updated CORS config.

### Verify Render

Open in a browser:

- https://ticketslot-backend.onrender.com/health  

Must return JSON like:

```json
{ "success": true, "message": "OK", "data": { "uptime": 1.23 } }
```

If you still see plain `Not Found`, check **Logs** on Render and redeploy.

---

## 2. Fix Vercel env (required)

Vite only embeds env vars at **build** time. Local `.env` is **not** used on Vercel.

**Project → Settings → Environment Variables** (Production):

| Name | Value |
|------|--------|
| `VITE_API_URL` | `https://ticketslot-backend.onrender.com/api` |
| `VITE_SOCKET_URL` | `https://ticketslot-backend.onrender.com` |

Then **Redeploy** the frontend (env changes need a new build).

### Vercel project settings

| Setting | Value |
|---------|--------|
| Root Directory | `client` |
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

`client/vercel.json` rewrites SPA routes to `index.html`.

---

## 3. CORS

After the API is actually serving `/health`, CORS will allow:

- Origins listed in `CLIENT_ORIGIN`
- Any `https://*.vercel.app`
- `*` if included in `CLIENT_ORIGIN`

---

## 4. Cold start (after API works)

Free Render sleeps after idle. First request can take 30–60s.
The client calls `/health` on load to wake the service.
