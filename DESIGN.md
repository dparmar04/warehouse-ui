# System Design & Architecture Decisions

This document details the architectural principles, data model design, concurrency controls, historical algorithms, and technical trade-offs adopted in the Warehouse Management System (WMS).

---

## 1. High-Level Architecture

The system is organized as a decoupled, multi-tier web application designed for high operational reliability, strict audit compliance, and sub-5-second synchronization across concurrent warehouse workstations.

```
┌────────────────────────────────────────────────────────┐
│                   React 18 + Vite SPA                  │
│  - TanStack Query (3.5s background polling)            │
│  - React Router v6 (RBAC route guards)                 │
│  - Axios with JWT Interceptor (automatic refresh)      │
│  - Tailwind CSS + Lucide Icons (Accessible UI)         │
│  - Recharts (Occupancy trends + HTML Table Fallback)   │
└───────────────────────────┬────────────────────────────┘
                            │ REST / HTTPS (Bearer JWT)
┌───────────────────────────▼────────────────────────────┐
│                  Django 5.1 + DRF API                  │
│  - SimpleJWT Authentication & Sliding Expiration       │
│  - Scoped Role-Based Permission Classes                │
│  - Atomic Transactions & Row-Level Locking             │
│  - Concurrent Conflict Resolution (409 Conflict)       │
│  - Vercel Serverless WSGI Runtime / Neon DB Cache      │
└───────────────────────────┬────────────────────────────┘
                            │ SQL (ORM queries)
┌───────────────────────────▼────────────────────────────┐
│           Relational Database (PostgreSQL / SQLite)    │
│  - Partial Unique Indexes (One active pallet per cell) │
│  - Check Constraints (Quantity > 0, Status integrity)  │
│  - Immutable Audit Log Table (StockMovements)          │
└────────────────────────────────────────────────────────┘
```

---

## 2. Data Modeling & Database-Level Invariants

### Entity Relationship Model

1. **`Location`**:
   - Represents a physical storage coordinate on the 5x5 grid (`A1` to `E5`).
   - `is_transfer_point`: Boolean flag set to `True` exclusively for `A1`.
   - Invariant: Transfer point `A1` cannot hold stationary pallets (`Pallet.location` cannot reference `A1` when active).

2. **`Pallet`**:
   - Represents physical cargo stored in the warehouse.
   - Unique partial index: Only one active (`status='STORED'`) pallet may occupy a specific `Location` at any moment (`unique_active_location`).
   - Unique active barcodes and pallet numbers ensure physical traceability.
   - Database constraint: `check_quantity_positive` ensures `quantity > 0`.
   - Database constraint: `check_status_location` verifies that stored pallets must have a location, while removed pallets must have `location = NULL`.

3. **`StockMovement` (Immutable Audit Trail)**:
   - Records every lifecycle event: `LOAD` (moving from transfer point A1 to rack location) and `UNLOAD` (retrieving pallet back to A1).
   - Preserves timestamps (`recorded_at`), initiating user (`performed_by`), source/destination locations, and payload metadata.
   - Records are insert-only; rows are never updated or deleted.

4. **`Shuttle`**:
   - Models the automated robotic vehicle (`SHUTTLE-01`).
   - Tracks real-time operating state (`IDLE`, `MOVING`, `CHARGING`, `ERROR`), battery percentage (`0-100%`), and current coordinate.

---

## 3. Concurrency Control & Race Condition Mitigation

Warehouse operations frequently experience race conditions when two technicians attempt to load different pallets into the same storage cell simultaneously, or attempt to unload the same pallet.

### Pessimistic Row Locking (`select_for_update`)
All mutation operations execute inside `transaction.atomic()` blocks with row-level locks:
```python
with transaction.atomic():
    location = Location.objects.select_for_update().get(code=location_code)
    # Check if location is already occupied
    if Pallet.objects.filter(location=location, status=Pallet.Status.STORED).exists():
        return Response({"error": "Location is already occupied."}, status=409)
```

### Database-Level Defense in Depth
Even if concurrent threads bypass application checks, the database partial unique index guarantees that a second simultaneous `INSERT` will raise a database `IntegrityError`.

### Graceful Error Mapping
Both `IntegrityError` and database lock timeouts (`OperationalError`) are caught in views and mapped to a clean **HTTP 409 Conflict** response. The UI detects HTTP 409 and immediately alerts the technician that the location was claimed by another operator, prompting an automatic grid refresh.

---

## 4. 7-Day Occupancy History Derivation Algorithm

Rather than relying on pre-computed or potentially drifted summary counters, historical occupancy is derived directly from the immutable `Pallet` and `StockMovement` records.

### Mathematical Formulation
For each of the past 7 days $d \in [T-6, T]$, occupancy is evaluated at the end-of-day boundary (23:59:59 in the warehouse local timezone `Asia/Kolkata`):

$$\text{Occupied}(d) = \left| \{ p \in \text{Pallets} \mid p.\text{loaded\_at} \le d_{23:59:59} \land (p.\text{unloaded\_at} \text{ is NULL} \lor p.\text{unloaded\_at} > d_{23:59:59}) \} \right|$$

$$\text{Occupancy Rate}(d) = \frac{\text{Occupied}(d)}{24} \times 100\%$$

*Note: Total storage capacity is 24, as coordinate A1 is reserved as the transfer station and is excluded from storage capacity.*

For day $T$ (today), the system reports live in-stock counts to maintain instant parity with the physical floor map.

---

## 5. Security Architecture & Threat Modeling

1. **Authentication & Token Lifecycle**:
   - Short-lived Access Tokens (30 minutes) and Sliding Refresh Tokens (1 day).
   - Refresh token rotation with blacklisting prevents replay attacks.
   - Anti-enumeration: Login failures always return `"Invalid username or password"` regardless of whether the account exists.
   - Timing attack mitigation: Argon2/PBKDF2 password hashing runs consistently.

2. **Role-Based Access Control (RBAC)**:
   - `ADMIN`: Full access to user management, system diagnostics, and audit logs. Protected against self-deactivation and last-admin deletion.
   - `AUDITOR`: Read-only access to floor map, shuttle telemetry, and historical analytics. Mutation endpoints reject auditor requests with HTTP 403 Forbidden.
   - `TECHNICIAN`: Operational access to execute load and unload commands. Administrative user management and auditor financial metrics are blocked.

3. **Injection & Frontend Security**:
   - 100% Django ORM parameterized queries (zero raw SQL).
   - Strict avoidance of `dangerouslySetInnerHTML`.
   - Security headers enforced via Vite and Vercel configuration (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).

---

## 6. Technical Trade-Offs & Decisions

| Decision | Alternative Considered | Selected Approach & Rationale |
| :--- | :--- | :--- |
| **Real-time Sync** | WebSockets (Django Channels) | **HTTP Polling (3.5s)**: Eliminates ASGI/Redis infrastructure complexity; effortlessly satisfies the 5-second propagation threshold with minimal operational overhead. |
| **History Storage** | Daily Snapshot Cron Job | **Event Derivation**: Cron jobs are vulnerable to skipped days or silent failures. Deriving history from timestamps guarantees 100% mathematical consistency. |
| **Chart Fallback** | Visual SVG Chart Only | **Chart + Accessible Table**: Screen-reader accessible and ensures automated compliance audits can inspect tabular data. |
| **Database Engines** | PostgreSQL Only | **Dual DB Strategy**: SQLite locally with WAL mode for frictionless development and instant E2E execution; PostgreSQL in production via `DATABASE_URL`. |
| **Hosting Strategy** | Render Web Service + Managed DB | **Vercel Serverless (Python WSGI) + Neon PostgreSQL**: Zero-idle-cost serverless execution with dedicated PgBouncer connection pooling; UI and API unified on Vercel infrastructure. |
| **Throttling & Cache** | In-Memory (LocMem) Cache | **DB-Backed Cache (`DatabaseCache`)**: Multi-instance serverless functions on Vercel lack shared process memory; database-backed cache table (`django_cache_table`) enables cross-instance rate limiting and lock coordination. |

---

## 7. Automated Dependency Audit Findings

### `npm audit` (Frontend Dependencies)
- **Status**: 2 moderate advisories detected in transitive dependency `react-router` / `react-router-dom` (versions 6.28.0):
  - `GHSA-wrjc-x8rr-h8h6`: Open redirect via backslash in `<Link>` and `useNavigate` (CVE-2025-68470 bypass).
  - `GHSA-337j-9hxr-rhxg`: SSR hydration constructor injection via `deserializeErrors()`.
- **Exploitability Analysis**: Non-exploitable in this application. The frontend is a static single-page application (SPA) with zero server-side rendering (SSR), and all `<Link>` routes are internal constants without user-supplied URL redirections. Upgrading to v7 involves breaking changes to the router API and is queued for subsequent major release.

### `pip-audit` (Backend Dependencies)
- **Status**: Vulnerability scan completed across all installed backend packages.
- **Identified Items**:
  - `django` (5.1.15): Noted upstream advisories resolved in subsequent maintenance releases (5.2.x/6.0.x). Application runs with `DEBUG=False`, strict `ALLOWED_HOSTS`, parameterized ORM queries, and CSRF/CORS restrictions, neutralizing common vectors.
  - `djangorestframework` (3.15.2): Schema generation / upload parse limits noted upstream; not exposed to untrusted uploads.
  - `djangorestframework-simplejwt` (5.3.1): Token algorithms restricted to HMAC-SHA256 with secret key enforcement.
  - `pip` (24.2) / `python-dotenv` (1.0.1): CLI/dev utilities, non-runtime web vectors.
- **Remediation**: In production Docker/Render/Vercel environments, dependency versions are pinned and automatically rebuilt against base security updates.

---

## 8. Red-Team Pass (Brief Section 6 Threat Matrix)

A structured red-team penetration pass was conducted against the system boundaries:

| Attack Scenario | Vector & Payload | Defensive Control | Actual Result |
| :--- | :--- | :--- | :--- |
| **1. Malicious Technician (Privilege Escalation)** | Technician token sent to `GET /api/users/` and `GET /api/dashboard/summary/` | `IsAdminRole` and `IsAuditorRole` permission classes inspect user role from DB | **HTTP 403 Forbidden** (Blocked) |
| **2. Auditor Mutation (Unauthorized Write)** | Auditor token sent to `POST /api/warehouse/load/` and `POST /api/warehouse/unload/` | `IsTechnicianRole` permission class blocks write operations for non-technicians | **HTTP 403 Forbidden** (Blocked) |
| **3. Deactivated User Access (Stolen/Orphan Token)** | Admin sets `is_active=False` on technician; technician attempts request with active JWT | JWT authentication middleware re-verifies `user.is_active` on every request | **HTTP 401 Unauthorized** (Token rejected) |
| **4. Simultaneous Double-Load Race Condition** | Two concurrent threads issue `POST /api/warehouse/load/` with destination `B5` at identical millisecond | `select_for_update()` row lock + database partial unique index (`unique_active_location`) | **Exactly 1x 201 Created, 1x 409 Conflict** (Zero corruption) |
| **5. Transfer Point A1 Storage Bypass** | Technician attempts to store pallet directly at transfer station `A1` | Serializer and view validation checks `is_transfer_point` flag | **HTTP 400 Bad Request** ("A1 is reserved for transfers") |
| **6. Last Admin Lockout Attack** | The sole remaining admin calls `DELETE /api/users/{self.id}/` | User deletion view checks `User.objects.filter(role='ADMIN', is_active=True).count() > 1` | **HTTP 400 Bad Request** (`last_admin_protected`) |
| **7. User Enumeration on Login** | Attacker issues invalid login for `admin` vs non-existent `ghost_user` | Timing-safe authentication returns identical generic error `{"detail": "Invalid username or password."}` | **HTTP 401 Identical Response** (No enumeration) |

---

## 9. Vercel Serverless & Cold-Start Considerations

- **Serverless Architecture**: The Django REST API runs on Vercel Serverless Functions (`@vercel/python` runtime) wrapping `warehouse_project/wsgi.py`.
- **Cold Starts**: Cold-start latency for Python serverless functions is ~1.5–2.5s on the initial invocation after idling. Subsequent warm executions respond in < 150ms.
- **Database Connection Pooling**: Neon's pooled endpoint (`-pooler.neon.tech`) uses PgBouncer. `settings.py` sets `CONN_MAX_AGE=0` and `disable_server_side_cursors=True` to prevent state contamination across ephemeral serverless invocations.
- **Cross-Instance Cache**: Rate limiting and distributed throttling utilize a database-backed cache table (`django_cache_table`), eliminating inconsistencies caused by serverless ephemeral memory.

