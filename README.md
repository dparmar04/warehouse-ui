# Warehouse Management System (WMS) - Frontend & E2E

Production-grade Warehouse Management System user interface built with React 18, TypeScript, Tailwind CSS, Vite, and Playwright. Communicates with the Django 5.1 REST API backend to provide real-time 5x5 warehouse floor visualization, autonomous shuttle telemetry, load/unload operations with concurrency control, auditor analytics, and role-based access control.

---

## Project Overview

- **Interactive 5x5 Floor Map**: Real-time visualization of 25 storage locations with distinct transfer point A1 styling, multi-criteria color-coding (green empty / red occupied), pallet badges, and tap targets exceeding 48px.
- **Autonomous Shuttle Telemetry**: Live status card showing ID, state, battery progress bar, and active location coordinates.
- **Cross-Session Live Polling**: Automatic polling every 3.5 seconds using TanStack Query; state updates propagate across concurrent technician sessions within 5 seconds without manual page refresh.
- **Auditor Analytics & Historical Trends**: 7-day occupancy percentage curve rendered via Recharts, accompanied by an accessible HTML table toggle and downloadable audit logs.
- **Role-Based Access Control (RBAC)**: Enforces three distinct enterprise roles (`ADMIN`, `AUDITOR`, `TECHNICIAN`) across navigation, routing guards, and UI action triggers.
- **Comprehensive E2E Suite**: 12 candidate-authored Playwright test cases achieving 100% pass rates across 3 consecutive executions with JSON report generation.

---

## Runtime Versions

| Tool | Version |
| :--- | :--- |
| **Node.js** | `>= 20.18.0` (pinned in `.nvmrc`) |
| **npm** | `>= 10.8.2` |
| **Python** (Backend) | `>= 3.12.0` |
| **Django** (Backend) | `5.1.15` |
| **Playwright** | `^1.48.0` |

---

## Local Development Setup

### 1. Prerequisites & Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Ensure environment configuration is set:
```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
The application will be accessible at `http://127.0.0.1:5173`.

### 4. Production Build
```bash
npm run build
```
Generates optimized static assets in `dist/`.

---

## Playwright End-to-End Test Suite

The repository contains 12 non-interactive Playwright E2E tests covering the complete candidate assessment matrix.

### Automated Test Runner (Windows PowerShell)
The included runner script seeds demo data, boots both backend and frontend servers on isolated ports, executes the test suite, writes JSON results to `test-results/results.json`, and cleans up all background processes:
```powershell
powershell -ExecutionPolicy Bypass -File .\run_e2e.ps1
```

### Manual Test Execution
If API and UI servers are already running locally:
```bash
npx playwright test
```

### Test Coverage Matrix (12 Tests)

| Spec File | Test Case Description | Role Tested | Verified Behavior |
| :--- | :--- | :--- | :--- |
| `01_auth_rbac.spec.ts` | Invalid login security check | Unauthenticated | Generic error message, no user enumeration |
| `01_auth_rbac.spec.ts` | Full Admin access | `ADMIN` | Access to Floor Map, Shuttle, Auditor Dashboard, and User Admin |
| `01_auth_rbac.spec.ts` | Auditor read-only access | `AUDITOR` | View map and dashboard; load/unload buttons and user admin hidden |
| `01_auth_rbac.spec.ts` | Technician operational access | `TECHNICIAN` | Load/unload buttons active; dashboard and user admin routes blocked |
| `02_warehouse_operations.spec.ts` | 5x5 Grid rendering | `TECHNICIAN` | 25 locations, transfer point A1 styled distinctly, green/red states |
| `02_warehouse_operations.spec.ts` | Load pallet into empty cell | `TECHNICIAN` | Modal submission, location turns occupied, drawer displays details |
| `02_warehouse_operations.spec.ts` | Unload pallet from cell | `TECHNICIAN` | Confirm modal, pallet returned to A1, cell turns green |
| `03_cross_session_polling.spec.ts` | Live cross-session polling | `TECHNICIAN` | Change in Session A reflects in Session B within 5s without refresh |
| `04_dashboard_and_shuttle.spec.ts` | Shuttle telemetry display | `AUDITOR` | Battery percentage, state badge, database-backed location |
| `04_dashboard_and_shuttle.spec.ts` | Auditor capacity dashboard | `AUDITOR` | Occupied/free KPI cards, Recharts 7-day trend, accessible table toggle |
| `05_admin_user_management.spec.ts` | Admin user provisioning | `ADMIN` | Create new technician user; verify immediate login and token issuance |
| `06_mobile_responsive.spec.ts` | Mobile viewport layout | `TECHNICIAN` | 360px viewport responsiveness, 5x5 grid scroll, touch drawer |

---

## Architectural & Deployment Documentation

- [System Architecture & Design Decisions](file:///c:/Users/Dhruv%20Parmar/OneDrive/Desktop/New%20folder/warehouse-ui/DESIGN.md)
- [Production Deployment Guide (Render + Vercel)](file:///c:/Users/Dhruv%20Parmar/OneDrive/Desktop/New%20folder/warehouse-ui/DEPLOY.md)
- [AI Assistance & Verification Disclosure](file:///c:/Users/Dhruv%20Parmar/OneDrive/Desktop/New%20folder/warehouse-ui/AI_USAGE.md)
