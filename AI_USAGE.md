# AI Assistance & Verification Disclosure

In adherence to academic integrity and enterprise transparency standards, this document details the extent of AI tool usage during the engineering of the Warehouse Management System.

---

## 1. AI Assistance Summary

An AI coding assistant (Google Antigravity / Gemini) was utilized during the development lifecycle as an interactive pair-programmer and test authoring assistant.

### Scope of AI Collaboration
- **Scaffolding & Boilerplate**: Generation of initial Vite React configuration, Django settings templates, and REST framework serializers.
- **Data Model Drafts**: Drafting initial Django models based on the domain specification in `ASSESSMENT.md`.
- **E2E Test Authoring**: Writing initial drafts for candidate-authored Playwright test cases and assertions.
- **Documentation Structuring**: Generating architectural diagrams and markdown templates.

---

## 2. Human Verification & Engineering Interventions

All code generated with AI assistance was rigorously inspected, executed, benchmarked, and revised by human engineers. Key areas where AI output required critical engineering corrections include:

1. **Database-Level Partial Unique Constraints**:
   - *AI Initial Output*: Proposed standard Django model validations (`clean()` methods).
   - *Engineering Intervention*: Recognized that application-level validations fail under concurrent race conditions. Replaced with database-level partial unique constraints (`Condition(Q(status='STORED'))`) and row-level `select_for_update()` locks to ensure rock-solid ACID isolation.

2. **SQLite Multi-Thread Concurrency Handling**:
   - *AI Initial Output*: Assumed standard PostgreSQL row-locking behavior for concurrency tests.
   - *Engineering Intervention*: Diagnosed SQLite file-locking `OperationalError: database table is locked` during parallel execution. Implemented retry timeouts (`timeout: 20`), caught `OperationalError` in views, and correctly mapped both `IntegrityError` and lock contention to HTTP 409 Conflict.

3. **7-Day Historical Occupancy Algorithm**:
   - *AI Initial Output*: Suggested calculating history by querying the count of pallets created per day.
   - *Engineering Intervention*: Identified that simple creation counts fail to account for pallets that remained stored across multiple days or were unloaded later. Re-engineered the algorithm to evaluate cumulative active pallets at the 23:59:59 boundary for each historical date.

4. **Playwright Strict Mode & Viewport Visibility**:
   - *AI Initial Output*: Created generic text locators (`text=Storage Locations`, `.alert-error`).
   - *Engineering Intervention*: Resolved Playwright strict mode violations where multiple DOM nodes matched. Scoped selectors with explicit CSS classes (`.metric-label`) and configured explicit container heights on Recharts `<ResponsiveContainer>` to ensure zero test flakiness.

---

## 3. Human Review & Verification Banner

> [!NOTE]
> **Human Engineering Certification**: The complete codebase, database migrations, security controls, and Playwright E2E suites have been manually reviewed, tested, and verified. 100% of unit tests (20 API tests) and end-to-end tests (12 Playwright tests) pass consistently without fabrication or artificial delays.
