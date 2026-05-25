# Deployment Guide

## Local PM2 Deployment

```bash
npm run build
npm run pm2:start
pm2 status
```

## Nginx Load Balancer

```bash
# From project root (Windows: use nginx.exe path)
nginx -c nginx/nginx.conf -p .
# Reload: nginx -s reload
# Stop: nginx -s stop
```

Access: http://localhost:8080

## Docker Deployment

```bash
docker compose up -d --build
docker compose exec app1 npx prisma db push
docker compose exec app1 npm run db:seed
```

## Switching Load Balancing Algorithms

Edit `nginx/nginx.conf` and change `proxy_pass` to:

- `http://ha_backend_round_robin`
- `http://ha_backend_least_conn`
- `http://ha_backend_ip_hash`

Then reload Nginx.

## Production Checklist

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Use production PostgreSQL credentials
- [ ] Enable HTTPS (TLS certificates on Nginx)
- [ ] Set `NODE_ENV=production`
- [ ] Configure firewall (only expose 80/443)
