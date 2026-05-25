# High Availability Cloud Application with Load Balancing and Failover Mechanism

**MCA Final Semester Project** — A production-structured, locally runnable cloud simulation using Next.js, PostgreSQL, Nginx, and PM2.

## Features

- **Multi-instance deployment** — 3 app instances (ports 3001–3003)
- **Nginx load balancing** — Round Robin, Least Connections, IP Hash
- **Automatic failover** — `max_fails`, `fail_timeout`, `proxy_next_upstream`
- **JWT authentication** — Cookie-based with RBAC (ADMIN / USER)
- **Admin monitoring dashboard** — Recharts, instance health, failover logs
- **Centralized logging** — Request, auth, error, failover logs in PostgreSQL
- **PM2 process management** — Production multi-instance orchestration
- **Docker support** — Full stack via `docker-compose`
- **Stress testing** — k6 and JMeter documentation

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 App Router, Tailwind CSS, Shadcn UI, Recharts |
| Backend | Next.js API Routes, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Auth | JWT (jose), bcrypt, HTTP-only cookies |
| DevOps | PM2, Nginx, Docker |
| Testing | Jest, Supertest, k6 |

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- (Optional) PM2, Nginx, Docker

### 1. Setup

```powershell
# Windows
.\scripts\setup.ps1
```

Or manually:

```bash
cp .env.example .env
npm install
npx prisma db push
npm run db:seed
```

### 2. Run Single Instance (Development)

```bash
npm run dev
# Open http://localhost:3000
```

### 3. Run 3 Instances + Load Balancer

```powershell
# Terminal 1-3 or use script
.\scripts\start-instances.ps1

# Terminal 4 - Nginx (from project root)
nginx -c nginx/nginx.conf -p .

# Access via load balancer
# http://localhost:8080
```

### 4. PM2 Production Mode

```bash
npm run build
npm run pm2:start
npm run pm2:logs
```

### 5. Docker

```bash
docker compose up -d --build
# App: http://localhost:8080
```

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ha-cloud.local | Admin@123 |
| User | user@ha-cloud.local | User@123 |

## Project Structure

```
├── app/                 # Next.js pages & API routes
├── components/          # UI components (Shadcn)
├── lib/                 # Auth, Prisma, validations
├── services/            # Metrics, logging, health
├── monitoring/          # Heartbeat system
├── middleware/          # Request logger
├── prisma/              # Schema & seed
├── nginx/               # Load balancer configs
├── docker/              # Dockerfile
├── scripts/             # Setup, failover, load test
├── docs/                # Extended documentation
├── tests/               # Jest unit & integration tests
└── ecosystem.config.js  # PM2 config
```

## API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Authenticated |
| GET | /api/auth/me | Authenticated |
| GET | /api/health | Public |
| GET | /api/monitoring/* | Admin |
| GET | /api/admin/* | Admin |

## Failover Testing

```powershell
.\scripts\simulate-failover.ps1 -Instance app2
.\scripts\health-check.ps1
```

## Testing

```bash
npm test                           # Unit tests
RUN_INTEGRATION=true npm test      # Integration (app running)
k6 run scripts/k6-load-test.js     # Load test
```

## Documentation

- [Setup & Architecture](app/docs/page.tsx) — In-app docs at `/docs`
- [Stress Testing](docs/stress-testing.md)
- [Nginx Config](nginx/nginx.conf) — Commented load balancing algorithms
- [API & ER Diagram](app/docs) — Full reference

## Environment Variables

See `.env.example` for all variables:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ha_cloud_db"
JWT_SECRET="your-secret-key"
INSTANCE_NAME="app1"
PORT=3001
```

## License

Academic project — MCA Final Semester.
