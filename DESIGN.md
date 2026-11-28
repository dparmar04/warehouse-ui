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
│  - Whitenoise Static Asset Serving                     │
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
