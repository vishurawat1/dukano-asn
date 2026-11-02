# Production Deployment & Security Architecture Plan

This document details the production deployment strategy, environment variable governance, and infrastructure security controls for the **Dukanoo Customer Order Tracking & Integration Platform**.

---

## 1. Architecture Overview

```
                          ┌──────────────────────────┐
                          │   Cloudflare / Route53   │ (DNS + WAF + DDoS Protection)
                          └─────────────┬────────────┘
                                        │ HTTPS / TLS 1.3
                                        ▼
                          ┌──────────────────────────┐
                          │  Application Load Balancer│ (SSL Termination)
                          └──────┬────────────┬──────┘
                                 │            │
            ┌────────────────────┘            └────────────────────┐
            ▼                                                      ▼
  ┌───────────────────────────┐                         ┌───────────────────────────┐
  │   Frontend Service (CDN)  │                         │  Backend API (Node/Express)│
  │   React + Vite SPA        │                         │  ECS Fargate / Cloud Run   │
  │   - Edge Caching          │                         │  - Helmet + Rate Limiter   │
  │   - Gzip / Brotli         │                         │  - Zod Request Validation  │
  └───────────────────────────┘                         └─────────────┬─────────────┘
                                                                      │ Private Subnet
                                                                      │ Parameterized SQL
                                                                      ▼
                                                        ┌───────────────────────────┐
                                                        │ Managed PostgreSQL 16     │
                                                        │ AWS RDS / Cloud SQL       │
                                                        │ Multi-AZ + Encrypted EBS  │
                                                        └───────────────────────────┘
```

---

## 2. Recommended Deployment Options

### Option A: AWS Containerized Stack (Enterprise Recommendation)
* **Frontend**: AWS CloudFront CDN distributing pre-built assets stored in private Amazon S3 with Origin Access Control (OAC).
* **Backend**: Dockerized Node.js/Express service running on **AWS ECS Fargate** (serverless containers with auto-scaling based on CPU/memory and request count).
* **Database**: **Amazon Aurora PostgreSQL (Multi-AZ)** in a private VPC subnet with automated snapshots and read replicas.
* **CI/CD**: GitHub Actions pipeline triggering automated test suites, linting, building multi-arch Docker containers, pushing to Amazon ECR, and executing zero-downtime rolling deployments on ECS.

### Option B: Modern PaaS Stack (Fast Time-to-Market)
* **Frontend**: **Vercel** with automatic preview deployments and edge routing.
* **Backend**: **Railway** or **Render** deploying the Dockerized Express API with health check probes on `/api/health`.
* **Database**: Managed PostgreSQL instance with automated daily backups and connection pooling (PgBouncer).

---

## 3. Secure Environment Variable Management

Managing sensitive credentials (database passwords, API secrets, encryption keys) requires strict isolation so secrets are **never** committed to version control or hardcoded into Docker images.

### Key Principles

1. **Never Bake Secrets into Container Images**:
   - Docker images are immutable artifacts that can be deployed across `development`, `staging`, and `production`.
   - Environment variables must be injected dynamically at container launch time.

2. **Secrets Manager Integration**:
   - In AWS: Secrets stored in **AWS Secrets Manager** or **AWS Systems Manager (SSM) Parameter Store**.
   - The ECS task definition references the ARN of the secret:
     ```json
     {
       "secrets": [
         {
           "name": "DATABASE_URL",
           "valueFrom": "arn:aws:secretsmanager:us-east-1:123456789012:secret:dukanoo/prod/db-url"
         }
       ]
     }
     ```
   - In PaaS/Kubernetes: Injected via sealed secrets or environment variables encrypted at rest with AES-256.

3. **Separation of Environments**:
   - Distinct databases and credentials for `development`, `staging`, and `production`.
   - Strictly no production data exported or synced to development machines.

4. **Zero-Trust Access & Least Privilege**:
   - Database user for the application has only `SELECT`, `INSERT`, `UPDATE` permissions on application tables — no `SUPERUSER` or `DROP TABLE` permissions.
   - IAM roles attached directly to ECS Tasks rather than long-lived API access keys.

5. **Rotation Policy**:
   - Automated secret rotation enabled in AWS Secrets Manager (e.g. 60-day rotation for database credentials).

---

## 4. Security & Hardening Safeguards

| Layer | Implementation | Security Benefit |
| :--- | :--- | :--- |
| **Authentication & Verification** | Two-factor Order Lookup (`Order ID` + Customer Email / Phone) | Prevents order enumeration and unauthenticated personal data leakage |
| **Brute-Force Protection** | `express-rate-limit` (100 requests per 15 min per IP) | Mitigates automated scraping and credential brute-forcing |
| **HTTP Headers** | `helmet` configured with HSTS, X-Content-Type-Options, Frameguard | Defends against clickjacking, MIME-sniffing, and cross-site scripting |
| **SQL Injection** | Parameterized SQL queries (`$1`, `$2`) via `pg` driver | Eliminates SQL injection vulnerabilities at the query layer |
| **Payload Validation** | Strict `zod` schemas on API request bodies | Rejects malformed, oversized, or unauthorized input fields |
| **Transport Security** | TLS 1.3 encryption across all communication | Data in transit is protected between client, server, and database |
| **Storage Encryption** | Storage volumes encrypted at rest with KMS keys | Protects database storage, backups, and logs |

---

## 5. Health Checks & Zero-Downtime Deployments

The backend exposes a lightweight health check endpoint at `GET /api/health`:
```json
{
  "status": "healthy",
  "timestamp": "2026-11-02T15:07:44.898Z",
  "uptime": 9.13,
  "database": {
    "driver": "PostgreSQL",
    "status": "connected"
  },
  "version": "1.0.0"
}
```

* **ALB Target Group Health Check**: Configured to ping `/api/health` every 15 seconds. If a container instance fails 2 consecutive checks, it is automatically drained and replaced.
* **Rolling Deployments**: During updates, new tasks are booted and verified against the health check before older tasks are decommissioned, guaranteeing zero customer downtime.
