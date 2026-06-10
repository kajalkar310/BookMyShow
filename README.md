# BookMyShow Clone

A full-stack movie ticket booking platform built with React + Vite (frontend) and Java 21 + Spring Boot (backend), featuring real-time seat locking, Razorpay payments, Redis caching, and Kafka event streaming.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Nginx (API Gateway)                      │
│                    Rate limiting · TLS · Routing                 │
└────────────────────┬────────────────────┬───────────────────────┘
                     │                    │
              /api/* │                    │ /*
                     ▼                    ▼
        ┌────────────────────┐  ┌──────────────────────┐
        │  Spring Boot 3.3   │  │    React + Vite       │
        │  Java 21 · Port 8080│  │    Dark Cinematic UI  │
        └─────────┬──────────┘  └──────────────────────┘
                  │
       ┌──────────┼──────────────┐
       ▼          ▼              ▼
  ┌─────────┐ ┌───────┐ ┌──────────────┐
  │  MySQL  │ │ Redis │ │    Kafka      │
  │  (JPA)  │ │(Cache)│ │(Async Events)│
  └─────────┘ └───────┘ └──────────────┘
```

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Wouter, React Query |
| Backend | Java 21, Spring Boot 3.3, Spring Security, JPA |
| Database | MySQL 8.0 with Hibernate ORM |
| Cache | Redis 7 (Lettuce client) |
| Messaging | Apache Kafka 7 (3 topics) |
| Auth | JWT (JJWT 0.12) |
| Payments | Razorpay Java SDK |
| Locking | Pessimistic locking (SELECT FOR UPDATE) |
| Monitoring | Prometheus + Grafana |
| Gateway | Nginx |
| Container | Docker, Kubernetes |
| CI/CD | GitHub Actions + Jenkins |
| Code Quality | SonarQube + JaCoCo |

## Project Structure

```
.
├── artifacts/
│   └── bookmyshow/          # React + Vite frontend
│       └── src/
│           ├── pages/       # All page components
│           ├── contexts/    # AuthContext
│           └── components/  # Navbar, MovieCard
├── lib/
│   ├── api-spec/            # OpenAPI 3.0 spec (source of truth)
│   └── api-client-react/    # Generated React Query hooks + Zod schemas
├── backend/                 # Spring Boot application
│   └── src/main/java/com/bookmyshow/
│       ├── controller/      # REST controllers
│       ├── service/         # Business logic
│       ├── repository/      # JPA repositories (pessimistic locking here)
│       ├── entity/          # JPA entities
│       ├── security/        # JWT filter, UserPrincipal
│       ├── config/          # Security, Redis, Kafka configs
│       ├── dto/             # Request/response DTOs
│       ├── kafka/           # Event producer & notification consumer
│       └── exception/       # Global error handling
├── k8s/                     # Kubernetes manifests
├── nginx/                   # Nginx API gateway config
├── monitoring/              # Prometheus config
├── jenkins/                 # Jenkinsfile
├── .github/workflows/       # GitHub Actions CI/CD
├── docker-compose.yml       # Full stack local setup
└── sonar-project.properties # SonarQube config
```

## Quick Start

### Option 1 — Docker Compose (Recommended)

```bash
# 1. Copy env vars
cp .env.example .env
# Edit .env: add your RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET

# 2. Start everything
docker-compose up -d

# Services:
#   Frontend  →  http://localhost:3000
#   Backend   →  http://localhost:8080/api
#   Nginx     →  http://localhost:80
#   Grafana   →  http://localhost:3001  (admin/admin)
#   Prometheus→  http://localhost:9090
```

### Option 2 — Local Development

**Prerequisites:** Java 21, Maven, Node 20, pnpm, MySQL 8, Redis 7, Kafka

```bash
# 1. Start infrastructure
docker-compose up -d mysql redis zookeeper kafka

# 2. Start backend
cd backend
cp ../.env.example .env
./mvnw spring-boot:run

# 3. Start frontend (from repo root)
pnpm install
pnpm --filter @workspace/bookmyshow run dev

# Frontend: http://localhost:5173
# Backend:  http://localhost:8080/api
```

## Key Features

### Seat Booking with Pessimistic Locking
```java
// BookedSeatRepository.java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT bs FROM BookedSeat bs WHERE bs.show.id = :showId AND bs.seat.id IN :seatIds ...")
List<BookedSeat> findAndLockConflictingSeats(Long showId, List<Long> seatIds);
```
When two users try to book the same seat simultaneously, the database row-level lock ensures only one succeeds. The other gets a `BookingException` with a clear error message.

### Redis Caching Strategy
| Cache | TTL | Invalidated by |
|---|---|---|
| `movies` | 30 min | Create/update movie |
| `cities` | 24 hrs | — |
| `theatres` | 1 hr | — |
| `shows` | 5 min | — |
| `seatLayouts` | 30 sec | New booking, cancellation |

### Kafka Topics
| Topic | Producer | Consumer |
|---|---|---|
| `booking-events` | `BookingEventProducer` | `NotificationConsumer` |
| `payment-events` | `PaymentService` | `NotificationConsumer` |
| `notifications` | Internal | Email/SMS service |

### Razorpay Payment Flow
1. User selects seats → `POST /api/bookings` → seats locked (PENDING), 10-min timer starts
2. User clicks "Pay" → `POST /api/payments/create-order` → Razorpay order created, orderId stored
3. Razorpay Checkout SDK opens in browser → user completes payment
4. Frontend calls → `POST /api/payments/verify` → HMAC-SHA256 signature verified → booking CONFIRMED

### JWT Auth Flow
```
POST /api/auth/register  →  { token, user }
POST /api/auth/login     →  { token, user }
GET  /api/auth/me        →  { user }  (requires Authorization: Bearer <token>)
```
Token is stored in `localStorage`. All protected requests automatically include `Authorization: Bearer <token>` via the custom fetch function.

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/movies` | Public | List movies (filter: language, genre, cityId) |
| GET | `/api/movies/featured` | Public | Featured movies |
| GET | `/api/movies/:id` | Public | Movie detail |
| POST | `/api/movies` | Admin | Create movie |
| GET | `/api/cities` | Public | List cities |
| GET | `/api/theatres` | Public | List theatres (filter: cityId) |
| GET | `/api/shows/movie?movieId=&cityId=&date=` | Public | Shows by movie |
| GET | `/api/shows/:id` | Public | Show detail |
| GET | `/api/shows/:id/seats` | Public | Seat layout |
| POST | `/api/bookings` | JWT | Create booking |
| GET | `/api/bookings` | JWT | My bookings |
| POST | `/api/bookings/:id/cancel` | JWT | Cancel booking |
| POST | `/api/payments/create-order` | JWT | Create Razorpay order |
| POST | `/api/payments/verify` | JWT | Verify & confirm payment |
| GET | `/api/search?q=` | Public | Search movies/cities/theatres/actors |
| GET | `/api/dashboard/stats` | Admin | Dashboard stats |

## Kubernetes Deployment

```bash
# Create namespace + apply all manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml

# Create secrets (fill in k8s/secrets-template.yaml first)
kubectl apply -f k8s/secrets-template.yaml

# Deploy infrastructure
kubectl apply -f k8s/mysql-deployment.yaml
kubectl apply -f k8s/redis-deployment.yaml

# Deploy backend (3 replicas) + HPA
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/hpa.yaml

# Expose via Ingress
kubectl apply -f k8s/ingress.yaml

# Check status
kubectl get pods -n bookmyshow
kubectl get hpa -n bookmyshow
```

## CI/CD

### GitHub Actions (`.github/workflows/ci-cd.yml`)
- **PR to main**: backend tests + frontend typecheck + SonarQube
- **Push to main**: + Docker build/push + K8s rolling deploy

### Jenkins (`jenkins/Jenkinsfile`)
- Full pipeline with JUnit reports, JaCoCo coverage, SonarQube quality gate, Docker push, K8s deploy

### Required Secrets
```
SONAR_HOST_URL, SONAR_TOKEN
KUBE_CONFIG (base64 kubeconfig)
RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
```

## Monitoring

Grafana at `http://localhost:3001` (admin/admin):
- JVM metrics (heap, GC, threads)
- HTTP request rates and latencies
- Booking funnel metrics
- Kafka consumer lag

Prometheus scrapes `/api/actuator/prometheus` every 10s.

## Environment Variables

See `.env.example` for all required variables. Critical ones:
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — get from Razorpay dashboard
- `JWT_SECRET` — at least 32 chars, ideally 64+ random chars
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` — MySQL connection

## Development

```bash
# Regenerate API client from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Typecheck everything
pnpm run typecheck

# Backend only
cd backend && ./mvnw test

# Add new DB schema, then run:
pnpm --filter @workspace/db run push
```
