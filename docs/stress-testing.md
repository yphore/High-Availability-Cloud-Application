# Stress Testing Guide

## Option 1: k6 (Recommended)

Install: https://k6.io/docs/get-started/installation/

```bash
# Run load test against load balancer
k6 run scripts/k6-load-test.js
```

## Option 2: Apache JMeter

1. Download JMeter from https://jmeter.apache.org/
2. Create Thread Group: 50 users, 10 ramp-up, 100 loops
3. Add HTTP Request Sampler:
   - Server: localhost
   - Port: 8080
   - Path: /api/health
4. Add listeners: View Results Tree, Aggregate Report
5. Run test and observe response times across instances

### JMeter Test Plan (manual setup)

| Element | Value |
|---------|-------|
| Threads | 50 |
| Ramp-up | 10 sec |
| Loop | 20 |
| Target | http://localhost:8080/api/health |
| Auth test | POST http://localhost:8080/api/auth/login |

## Failover Test During Load

1. Start k6 load test
2. Run `.\scripts\simulate-failover.ps1 -Instance app2`
3. Verify requests continue via Nginx failover
4. Check Admin Dashboard → Failover Event History

## Expected Results

- No single point of failure when one instance stops
- Response time may spike briefly during failover
- Nginx `proxy_next_upstream` routes to healthy backends
