---
name: BookMyShow architecture
description: Key non-obvious architectural decisions for the BookMyShow clone.
---

**Spring Boot context path:** `server.servlet.context-path=/api` — all routes are `/api/*`. The frontend, Nginx config, and K8s ingress all expect this prefix.

**Kafka is non-blocking:** `BookingEventProducer.sendBookingEvent` catches all exceptions silently. Core booking flow succeeds even when Kafka is down. Notifications are best-effort.

**Redis seat layout TTL is 30s** (intentionally short): Seat availability changes rapidly during booking. The `seatLayouts` cache is evicted on every `createBooking` and `cancelBooking` call too.

**Pessimistic locking location:** `BookedSeatRepository.findAndLockConflictingSeats` uses `@Lock(LockModeType.PESSIMISTIC_WRITE)` — this is the only place row-level locking happens. Always call inside `@Transactional`.

**Node.js API server is a scaffold only:** `artifacts/api-server` returns 404 for all `/api/*` routes in Replit dev. The real backend is Spring Boot, launched via Docker Compose.

**MySQL seed data:** `backend/src/main/resources/init.sql` runs on first Docker container init. Re-running will hit `INSERT IGNORE` and be safe.

**JWT token storage:** Frontend stores JWT in `localStorage` under key `bms_token`. `setAuthTokenGetter` in `main.tsx` injects it as `Authorization: Bearer` on every API call via the custom fetch layer.
