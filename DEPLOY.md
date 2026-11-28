# Production Deployment Guide (Vercel + Neon PostgreSQL)

This guide provides end-to-end instructions for deploying both the Django REST API backend (`warehouse-api`) and the React SPA frontend (`warehouse-ui`) entirely on **Vercel** with serverless **Neon PostgreSQL**.

---

## Architecture Overview

```
[ Browser / Mobile Client ]
            │
            ▼ (HTTPS / Global Edge CDN)
[ Vercel CDN - React 18 SPA ] (warehouse-ui)
            │
            ▼ (REST API / Bearer JWT / CORS)
[ Vercel Serverless Function - Python Django WSGI ] (warehouse-api)
            │
            ▼ (Pooled TLS / PgBouncer / sslmode=require)
[ Neon Serverless PostgreSQL ]
```

---

## 1. Provision Serverless PostgreSQL on Neon

1. Sign up for a free account at [Neon.tech](https://neon.tech).
2. Create a new project named `warehouse-db`.
3. In the project dashboard, select the **Pooled connection** checkbox to obtain the pooled connection string (uses port 5432 or 6543 with PgBouncer):
   ```
   postgresql://<user>:<password>@ep-<endpoint>-pooler.<region>.neon.tech/neondb?sslmode=require
   ```
4. Save this connection string securely. It will be passed as `DATABASE_URL`.

---

## 2. Run Migrations & Seed Demo Data Locally Against Neon

Because Vercel Python runtime operates as ephemeral stateless functions without an interactive shell, schema migrations and initial database seeding are run once locally against the Neon database.

Open PowerShell or terminal on your machine:

```powershell
cd warehouse-api

# 1. Set the Neon DATABASE_URL
$env:DATABASE_URL = "postgresql://<user>:<password>@ep-<endpoint>-pooler.<region>.neon.tech/neondb?sslmode=require"

# 2. Set the disposable evaluation credentials for seed_demo
$env:EVAL_ADMIN_USERNAME = "demo_admin"
$env:EVAL_ADMIN_PASSWORD = "<YourSecureAdminPassword12!>"
$env:EVAL_AUDITOR_USERNAME = "demo_auditor"
$env:EVAL_AUDITOR_PASSWORD = "<YourSecureAuditorPassword12!>"
$env:EVAL_TECHNICIAN_USERNAME = "demo_technician"
$env:EVAL_TECHNICIAN_PASSWORD = "<YourSecureTechPassword12!>"

# 3. Activate local venv & run migrations
.\venv\Scripts\activate
python manage.py migrate

# 4. Create the cache table for DB-backed cross-instance cache
python manage.py createcachetable

# 5. Idempotently seed accounts, shuttle telemetry, and 7-day movement history
python manage.py seed_demo
```

---

## 3. Deploy Backend API to Vercel (`warehouse-api`)

1. Push your `warehouse-api` repository to GitHub or GitLab.
2. In the [Vercel Dashboard](https://vercel.com), click **Add New...** > **Project**.
3. Import the `warehouse-api` repository.
4. Framework Preset: **Other** (Vercel automatically detects `vercel.json` and configures the `@vercel/python` serverless WSGI runtime).
5. Open **Environment Variables** and add the following:

   | Key | Value | Description |
   | :--- | :--- | :--- |
   | `DATABASE_URL` | `postgresql://...neon.tech/neondb?sslmode=require` | Pooled Neon PostgreSQL connection |
   | `DJANGO_SECRET_KEY` | `long-random-string-at-least-50-chars` | Production crypto signing key |
   | `DJANGO_DEBUG` | `False` | Disables debug mode in production |
   | `ALLOWED_HOSTS` | `.vercel.app` | Allows requests from Vercel preview & prod domains |
   | `EVAL_ADMIN_USERNAME` | `demo_admin` | Admin username |
   | `EVAL_ADMIN_PASSWORD` | `<YourSecureAdminPassword12!>` | Admin password (must match seeded pass) |
   | `EVAL_AUDITOR_USERNAME` | `demo_auditor` | Auditor username |
   | `EVAL_AUDITOR_PASSWORD` | `<YourSecureAuditorPassword12!>` | Auditor password (must match seeded pass) |
   | `EVAL_TECHNICIAN_USERNAME` | `demo_technician` | Technician username |
   | `EVAL_TECHNICIAN_PASSWORD` | `<YourSecureTechPassword12!>` | Tech password (must match seeded pass) |

   > **Note on Secrets**: The six `EVAL_*` credentials and `DATABASE_URL` are configured exclusively as Vercel environment variables in the dashboard and are never committed to the Git repository.

6. Click **Deploy**.
7. Once deployed, copy your assigned API production domain (e.g., `https://warehouse-api-xyz.vercel.app`).
8. Verify the health check:
   ```bash
   curl -i https://warehouse-api-xyz.vercel.app/health/
   # Expect HTTP 200: {"status":"ok","database":"connected","timestamp":...}
   ```

---

## 4. Deploy Frontend UI to Vercel (`warehouse-ui`)

1. Push your `warehouse-ui` repository to GitHub or GitLab.
2. In the [Vercel Dashboard](https://vercel.com), click **Add New...** > **Project** and select `warehouse-ui`.
3. Configure build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. In **Environment Variables**, add:
   - `VITE_API_BASE_URL`: `https://warehouse-api-xyz.vercel.app` (your backend Vercel URL from step 3)
5. Click **Deploy**.
6. Once deployed, copy your assigned frontend domain (e.g., `https://warehouse-ui-abc.vercel.app`).

---

## 5. Configure CORS on API & Finalize

1. Go back to your `warehouse-api` project in the Vercel Dashboard.
2. Navigate to **Settings** > **Environment Variables**.
3. Add or update:
   - `CORS_ALLOWED_ORIGINS`: `https://warehouse-ui-abc.vercel.app`
4. Go to **Deployments** > Click the three dots on the latest deployment > **Redeploy** to apply the updated CORS origin.

---

## 6. Post-Deployment Verification Checklist

1. **Health Probe**:
   ```bash
   curl -i https://<your-api>.vercel.app/health/
   # Expect HTTP 200 with {"status":"ok","database":"connected","timestamp":...}
   ```
2. **CORS Verification**:
   ```bash
   curl -H "Origin: https://<your-ui>.vercel.app" \
        -H "Access-Control-Request-Method: POST" \
        -H "Access-Control-Request-Headers: Content-Type" \
        -X OPTIONS -i https://<your-api>.vercel.app/api/auth/login/
   # Expect HTTP 200 with Access-Control-Allow-Origin: https://<your-ui>.vercel.app
   ```
3. **Login Smoke Test**:
   Open `https://<your-ui>.vercel.app` in your browser and sign in with `demo_admin` and your configured password.
4. **Operations Smoke Test**:
   - As `demo_technician`, load a pallet into free location `B1`. Verify that the 5x5 grid updates to `OCCUPIED`.
   - As `demo_auditor`, open the Auditor Dashboard to inspect the 7-day occupancy trend curve and toggle to table view.

---

## 7. Performance, Cold-Start & Serverless Notes

- **Vercel Serverless Execution Limits**: `warehouse-api/vercel.json` configures `maxDuration: 60` seconds for the Python WSGI entrypoint, well exceeding typical REST transaction response times (< 150ms).
- **Cold Starts**: Serverless Python functions on Vercel spin down after periods of inactivity. An initial cold-start request takes ~1.5–2.5s. Neon database compute endpoints auto-suspend after 5 minutes of inactivity on the free tier and resume in ~500ms.
- **Connection Pooling**: Neon's pooled connection endpoint handles high concurrency via PgBouncer. `CONN_MAX_AGE=0` and `disable_server_side_cursors=True` prevent serverless function state leakage and cursor conflicts across invocations.
- **Cache Coordination**: Multi-instance serverless functions use a shared PostgreSQL table (`django_cache_table` created via `createcachetable`) for application caching and rate-limiting coordination.
