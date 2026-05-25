# API Documentation

Base URL: `http://localhost:8080` (via Nginx) or `http://localhost:3001` (direct instance)

## Authentication

### POST /api/auth/register

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password1"
}
```

### POST /api/auth/login

```json
{
  "email": "admin@ha-cloud.local",
  "password": "Admin@123"
}
```

Sets HTTP-only `ha_auth_token` cookie.

### POST /api/auth/logout

Requires authentication. Clears cookie and ends session.

### GET /api/auth/me

Returns current user profile, active session, and request statistics.

## Health

### GET /api/health

Public endpoint for load balancer health checks.

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "instance": "app1",
    "port": 3001,
    "metrics": { "cpu": 12.5, "memory": 45.2, "uptime": 3600 }
  }
}
```

## Monitoring (Admin only)

- `GET /api/monitoring/instances` — All server instances
- `GET /api/monitoring/logs?type=AUTH&limit=50` — System and request logs
- `GET /api/monitoring/metrics` — Aggregated metrics with chart data
- `GET /api/monitoring/failovers` — Failover and health check history

## Admin

- `GET /api/admin/users` — List all users
- `GET /api/admin/stats` — Dashboard overview statistics
