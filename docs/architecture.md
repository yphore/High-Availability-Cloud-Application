# Architecture Documentation

## System Overview

This project simulates a distributed cloud environment on a single machine using multiple application instances behind an Nginx reverse proxy/load balancer.

```
                    ┌─────────────┐
                    │   Client    │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │    Nginx    │  :8080
                    │ Load Balancer│
                    └──────┬──────┘
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
    │   app1      │ │   app2      │ │   app3      │
    │   :3001     │ │   :3002     │ │   :3003     │
    └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
           │               │               │
           └───────────────┼───────────────┘
                           │
                    ┌──────▼──────┐
                    │ PostgreSQL  │
                    └─────────────┘
```

## High Availability Concepts Demonstrated

1. **Redundancy** — Three identical app instances
2. **Load Distribution** — Nginx upstream with configurable algorithms
3. **Failover** — Automatic rerouting when instance fails health checks
4. **Monitoring** — Heartbeat, metrics, centralized logging
5. **Stateless Apps** — Session/token in DB + JWT cookies

## Component Responsibilities

| Component | Responsibility |
|-----------|----------------|
| Next.js App | Business logic, API, UI dashboards |
| Prisma | ORM, type-safe DB access, migrations |
| Nginx | HTTP load balancing, failover routing |
| PM2 | Process management, auto-restart |
| Heartbeat | Periodic metrics push to DB |
| Middleware | JWT validation, RBAC, route protection |

## Data Flow

1. User request hits Nginx on port 8080
2. Nginx selects backend via load balancing algorithm
3. Next.js handles request, middleware logs timing
4. Response includes `X-Instance-Name` header
5. Metrics updated via heartbeat every 10s

## ER Diagram (Text)

- **User** (1) ──< (N) **Session**
- **User** (1) ──< (N) **RequestLog**
- **ServerInstance** — independent registry
- **FailoverLog**, **HealthLog**, **SystemLog** — audit tables
