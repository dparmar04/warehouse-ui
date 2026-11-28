# Production Deployment Guide

This guide provides instructions for deploying the Warehouse Management System to production environments.

## Architecture Overview

```
[ Browser / Client ]
        │
        ▼ (HTTPS)
[ Vercel CDN - React SPA ] (warehouse-ui)
        │
        ▼ (REST API / Bearer JWT)
[ Render Web Service - Django ] (warehouse-api)
        │
        ▼ (SSL / Connection Pooling)
[ Neon / Render Managed PostgreSQL ]
```

---

## 1. Backend Deployment (Render + Managed PostgreSQL)

### Option A: Blueprint Deployment (render.yaml)
1. Fork or push the `warehouse-api` repository to GitHub/GitLab.
2. In the [Render Dashboard](https://dashboard.render.com), click **Blueprints** > **New Blueprint Instance**.
3. Connect your repository. Render automatically reads `render.yaml` and sets up:
   - Web Service: `warehouse-api` (Python runtime with Gunicorn)
   - Database: `warehouse-postgres` (PostgreSQL 16)
4. Set required secret environment variables in the Render Dashboard:
   - `EVAL_ADMIN_PASSWORD`: Secure random password (12+ characters)
   - `EVAL_AUDITOR_PASSWORD`: Secure random password (12+ characters)
   - `EVAL_TECHNICIAN_PASSWORD`: Secure random password (12+ characters)
   - `CORS_ALLOWED_ORIGINS`: Your Vercel frontend URL (e.g. `https://warehouse-ui.vercel.app`)

### Option B: Manual Setup with Neon PostgreSQL
1. Create a free serverless PostgreSQL database at [Neon.tech](https://neon.tech).
2. Copy the connection string (`postgresql://user:pass@ep-xyz.neon.tech/neondb?sslmode=require`).
3. Create a **Web Service** on Render pointing to `warehouse-api`:
   - **Environment**: Python 3.12
   - **Build Command**: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - **Start Command**: `gunicorn warehouse_project.wsgi:application --bind 0.0.0.0:$PORT --workers 3`
4. Configure Environment Variables:
   - `DATABASE_URL`: Your Neon connection string
   - `DEBUG`: `False`
   - `ALLOWED_HOSTS`: `.onrender.com`
   - `CORS_ALLOWED_ORIGINS`: `https://<your-ui-domain>.vercel.app`
   - `DJANGO_SECRET_KEY`: Long random string (50+ chars)

### Initial Seeding on Production
Open the Render Web Shell or run via SSH:
```bash
python manage.py seed_demo
```
This idempotently creates the 5x5 grid locations, seeds 3 baseline users (`demo_admin`, `demo_auditor`, `demo_technician`), initializes the shuttle `SHUTTLE-01`, and generates realistic 7-day occupancy movement history.

---

## 2. Frontend Deployment (Vercel)

1. Push `warehouse-ui` to GitHub/GitLab.
2. In [Vercel](https://vercel.com), click **Add New Project** and select `warehouse-ui`.
3. Configure build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. Set Environment Variables:
   - `VITE_API_BASE_URL`: `https://warehouse-api.onrender.com` (your backend Render URL)
5. Click **Deploy**.
6. The included `vercel.json` ensures client-side routing rewrites all routes to `/index.html` and adds recommended security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

---

## 3. Post-Deployment Verification Checklist

1. **Health Probe**:
   ```bash
   curl -i https://<your-api>.onrender.com/health/
   # Expect HTTP 200 with {"status":"ok","database":"connected","timestamp":...}
   ```
2. **CORS Verification**:
   ```bash
   curl -H "Origin: https://<your-ui>.vercel.app" \
        -H "Access-Control-Request-Method: POST" \
        -H "Access-Control-Request-Headers: Content-Type" \
        -X OPTIONS -i https://<your-api>.onrender.com/api/auth/login/
   # Expect HTTP 200 with Access-Control-Allow-Origin: https://<your-ui>.vercel.app
   ```
3. **Login Smoke Test**:
   Open `https://<your-ui>.vercel.app` in your browser and sign in with `demo_admin` and your configured password.
4. **Operations Smoke Test**:
   Load a pallet into location `B2` and verify the grid updates immediately. Log in on a second incognito browser tab as `demo_auditor` and verify the 7-day occupancy chart renders correctly.
