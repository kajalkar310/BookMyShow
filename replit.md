# BookMyShow Clone

A full-stack movie ticket booking platform — users browse movies, pick shows, select seats on an interactive grid, and pay with Razorpay. Built to production-grade standards with real seat locking, async event streaming, and a full CI/CD pipeline.

## Run & Operate

- **Frontend (Replit preview):** already running at `/` — the `artifacts/bookmyshow: web` workflow serves it
- **Backend (Docker only):** `docker-compose up -d` — starts MySQL, Redis, Kafka, Spring Boot, Nginx, Grafana, Prometheus
- **Backend standalone:** `cd backend && ./mvnw spring-boot:run` (requires Java 21, MySQL, Redis, Kafka running)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- Required env: see `.env.example`

## Stack

- **Frontend:** React 18, Vite, TypeScript, Wouter, React Query, dark cinematic theme
- **Backend:** Java 21, Spring Boot 3.3.5, Spring Security + JWT, JPA/Hibernate
- **DB:** MySQL 8 with pessimistic locking (SELECT FOR UPDATE)
- **Cache:** Redis 7 (Lettuce) — 5 cache regions with per-region TTLs
- **Messaging:** Apache Kafka — 3 topics (booking-events, payment-events, notifications)
- **Payments:** Razorpay (HMAC-SHA256 signature verification)
- **Monitoring:** Prometheus + Grafana
- **Gateway:** Nginx with rate limiting
- **CI/CD:** GitHub Actions + Jenkins + SonarQube

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all endpoints)
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks + Zod schemas
- `lib/api-client-react/src/custom-fetch.ts` — custom fetch with JWT Bearer injection via `setAuthTokenGetter`
- `artifacts/bookmyshow/src/` — React frontend (pages/, components/, contexts/AuthContext.tsx)
- `backend/src/main/java/com/bookmyshow/` — Spring Boot source
- `backend/src/main/java/com/bookmyshow/repository/BookedSeatRepository.java` — pessimistic locking query
- `docker-compose.yml` — full local stack
- `k8s/` — Kubernetes manifests (namespace, deployments, configmap, secrets, ingress, HPA)
- `.github/workflows/ci-cd.yml` — GitHub Actions pipeline
- `jenkins/Jenkinsfile` — Jenkins pipeline

## Architecture decisions

- **Pessimistic locking over optimistic:** Movie ticket booking has high contention on popular shows. Pessimistic WRITE locks on `booked_seats` guarantee correctness at the cost of slightly lower throughput — acceptable for this domain.
- **Redis cache TTLs are intentionally short for seat layouts (30s):** Seat availability changes rapidly during booking windows. 30s is a reasonable balance between cache hits and stale data.
- **Kafka is non-blocking for core booking flow:** `BookingEventProducer` swallows Kafka failures silently — booking succeeds even if Kafka is down. Notifications are best-effort.
- **JWT stored in localStorage + `setAuthTokenGetter`:** The custom-fetch layer injects `Authorization: Bearer` headers automatically for all API calls. No per-component token logic needed.
- **Context path `/api`:** Spring Boot sets `server.servlet.context-path=/api` so all routes are `/api/*`, matching the frontend expectations and Nginx proxy config.

## Product

- Browse movies by city, language, genre with featured carousel
- Movie detail page with cast, trailer, ratings, and show schedule by date
- Interactive seat selector grid (REGULAR/PREMIUM/VIP tiers, color-coded, booked seats greyed)
- Razorpay checkout with server-side signature verification
- My Bookings page with booking history and cancellation
- Global search across movies, cities, theatres, actors
- Admin dashboard with revenue, booking counts, top movies

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The Node.js Express API server (`artifacts/api-server`) is a scaffold only — it returns 404 for all `/api/*` routes in dev. The real API is the Spring Boot backend, run with Docker Compose.
- `@workspace/api-client-react` exports two paths: `.` (main index) and `./src/custom-fetch` (auth helper). Both are in `package.json` exports.
- Backend `application.yml` reads all sensitive values from env vars — never has hardcoded secrets.
- MySQL seed data is in `backend/src/main/resources/init.sql` (runs on first Docker init).
- The Maven wrapper (`backend/mvnw`) must be `chmod +x` before use.
