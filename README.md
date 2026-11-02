# Dukanoo | Customer Order Tracking & Integration Platform

A production-grade, mobile-first customer order tracking interface built with **React.js**, **Node.js**, **Express.js**, and **PostgreSQL**.

Allows customers to track demo orders through each fulfillment milestone in real time, inspect item details, view pricing breakdowns, and test error-handling scenarios.

---

## 📸 Screenshots Showcase

### 1. Mobile-First Order Lookup
Clean, mobile-optimized order lookup screen with verification tabs (Email, Phone, ZIP), quick 1-click demo order cards, and QA error state triggers:

![Order Lookup Screen](screenshots/01-order-lookup-mobile.png)

---

### 2. Delivered Order Timeline (Desktop View)
Full milestone progression through **Pending → Confirmed → Preparing → Dispatched → Delivered**, displaying completed stages with green checkmarks, ordered items, pricing summary, and courier tracking:

![Delivered Order Timeline](screenshots/02-order-timeline-delivered-desktop.png)

---

### 3. Dispatched / In-Transit Order (Mobile View)
Mobile viewport showing the pulsing active stage beacon on **Dispatched & In Transit**, upcoming milestones, courier details, and the live carrier/warehouse event log:

![Dispatched Order Mobile](screenshots/03-order-timeline-dispatched-mobile.png)

---

### 4. Comprehensive Error Handling States

| HTTP 404: Order Not Found | HTTP 403: Verification Mismatch | HTTP 500: System Error & Retry |
| :---: | :---: | :---: |
| ![404 Not Found](screenshots/04-error-state-404-not-found.png) | ![403 Verification Failed](screenshots/05-error-state-403-verification-failed.png) | ![500 Server Error](screenshots/06-error-state-500-server-error.png) |
| *Clear feedback with troubleshooting tips and demo recovery button* | *Privacy security safeguard explaining required verification info* | *System outage alert with one-click retry button* |

---

## 🎯 Key Features

1. **Order Lookup & Security Verification**:
   - Two-factor lookup combining **Order ID** (`ORD-XXXX-XXX`) and a verification method (**Email**, **Phone**, or **ZIP code**) to prevent unauthorized order enumeration.
   - 1-click **Instant Demo Order Selectors** representing each fulfillment stage.
   - Built-in QA buttons to test `404 Not Found`, `403 Bad Verification`, and `500 Server Error`.

2. **Progression Order Timeline**:
   - Stepper visualizing all stages: `Pending` ➔ `Confirmed` ➔ `Preparing` ➔ `Dispatched` ➔ `Delivered`.
   - Distinct visual states:
     - **Completed**: Solid emerald badge, checkmark icon, exact completion timestamp.
     - **Current**: Pulsing beacon ring, vibrant highlight badge, animated live indicator.
     - **Upcoming**: Muted outline, dashed line, estimated target date.
   - Expandable **Live Carrier & Warehouse Activity Log** with chronological scan events.

3. **Complete Order & Package Details**:
   - Order ID with quick copy-to-clipboard button and tooltip confirmation.
   - Itemized product list with high-res thumbnails, SKU badges, quantities, unit prices, and line totals.
   - Financial breakdown: Subtotal, shipping fee, promotional discounts (`WELCOME10`), taxes, and grand total.
   - Courier information: Carrier name, tracking number with link, delivery address, and notes.

4. **API Integration & Resilience**:
   - Centralized API service with typed error classes (`AppApiError`).
   - Handles `Loading` (skeleton shimmer layout), `Empty`, `Invalid Input` (Zod validation), and `Server Error` with retry capability.
   - URL synchronization (`?orderId=...&verify=...`) for bookmarkable and shareable order links.

5. **Dual Database Architecture**:
   - Production PostgreSQL database with schema migrations, relational tables, and indexes.
   - Built-in zero-config fallback to an in-memory repository if PostgreSQL is not active, guaranteeing zero setup friction on any machine.

---

## 🧪 Demo Orders for Reviewers

You can test the application using any of the seeded demo orders below:

| Order ID | Stage Status | Customer Name | Verification Email | Verification Phone | Order Total | Highlights |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ORD-7821-DEL` | **Delivered** | Sarah Jenkins | `sarah.jenkins@example.com` | `(555) 234-5678` | $275.80 | All 5 stages complete, FedEx delivery proof |
| `ORD-6542-DIS` | **Dispatched** | Marcus Chen | `marcus.chen@example.com` | `(555) 876-5432` | $327.63 | In transit with DHL courier (4 stops away) |
| `ORD-4109-PRE` | **Preparing** | Elena Rostova | `elena.rostova@example.com` | `(555) 432-1098` | $120.57 | Picked from warehouse, packaging in progress |
| `ORD-3320-CNF` | **Confirmed** | David Kim | `david.kim@example.com` | `(555) 321-7654` | $95.38 | Payment verified, inventory allocated |
| `ORD-1098-PEN` | **Pending** | Chloe Dupont | `chloe.dupont@example.com` | `(555) 901-2345` | $41.68 | Awaiting bank clearance / fraud review |

---

## 🚀 Quick Start & Setup Instructions

### Prerequisites
- **Node.js** v18+ (tested on Node v20 & v22)
- **npm** v9+
- *Optional*: Local **PostgreSQL** (if not installed, the app automatically runs in zero-config in-memory mode)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/dukanoo.git
cd dukanoo

# Installs root, server, and client dependencies in one command
npm run install:all
```

### 2. Database Setup (Optional)
If you have PostgreSQL running locally:
```bash
# Creates schema tables and seeds demo orders
npm run db:setup
```
*(If PostgreSQL is not running, the application gracefully switches to the bundled in-memory repository with zero configuration needed).*

### 3. Run Development Servers
```bash
# Starts both Express backend (port 5005) and Vite React frontend (port 5173) concurrently
npm run dev
```

Open your browser at: **[http://localhost:5173](http://localhost:5173)**

---

## 🐳 Docker Deployment

To launch the full stack with containerized PostgreSQL and Node.js using Docker Compose:

```bash
# Build and run containers
docker compose up --build

# Open the app at http://localhost:5005
```

---

## 📡 API Documentation

### Base URL: `/api`

### 1. Look Up Order
* **Endpoint**: `POST /api/orders/lookup`
* **Description**: Verifies customer credentials and retrieves full order details, timeline, items, and carrier info.
* **Request Body**:
```json
{
  "orderId": "ORD-7821-DEL",
  "verificationValue": "sarah.jenkins@example.com",
  "verificationType": "auto"
}
```
* **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "id": "ORD-7821-DEL",
    "orderNumber": 7821,
    "orderDate": "2026-10-28T10:14:00.000Z",
    "status": "delivered",
    "customer": {
      "name": "Sarah Jenkins",
      "email": "sarah.jenkins@example.com",
      "phone": "+1 (555) 234-5678",
      "address": {
        "street": "452 King Street, Apt 3B",
        "city": "San Francisco",
        "state": "CA",
        "postalCode": "94107",
        "country": "United States"
      }
    },
    "items": [
      {
        "id": "item-101",
        "name": "Dukanoo Artisan Leather Backpack",
        "sku": "DKN-BP-001-BLK",
        "quantity": 1,
        "unitPrice": 189.0,
        "totalPrice": 189.0,
        "imageUrl": "https://images.unsplash.com/...",
        "variant": "Full Grain Black"
      }
    ],
    "pricing": {
      "subtotal": 280.0,
      "shipping": 0.0,
      "tax": 23.8,
      "discount": 28.0,
      "discountCode": "WELCOME10",
      "total": 275.8,
      "currency": "USD"
    },
    "timeline": [
      {
        "stage": "pending",
        "label": "Order Placed",
        "status": "completed",
        "timestamp": "2026-10-28T10:14:00.000Z"
      },
      {
        "stage": "delivered",
        "label": "Delivered",
        "status": "completed",
        "timestamp": "2026-10-31T14:22:00.000Z"
      }
    ]
  }
}
```

* **Error Responses**:
  - `400 Bad Request` (`VALIDATION_ERROR`): Missing required fields or invalid format.
  - `403 Forbidden` (`VERIFICATION_FAILED`): Order exists, but the provided email or phone does not match.
  - `404 Not Found` (`ORDER_NOT_FOUND`): Order ID was not found.
  - `429 Too Many Requests` (`RATE_LIMIT_EXCEEDED`): Excessive lookup attempts from this IP.
  - `500 Internal Server Error` (`INTERNAL_SERVER_ERROR`): Server or upstream error.

---

### 2. List Demo Orders
* **Endpoint**: `GET /api/demo-orders`
* **Description**: Returns all demo orders and their verification credentials for reviewer testing.

### 3. Health Check
* **Endpoint**: `GET /api/health`
* **Response**:
```json
{
  "status": "healthy",
  "timestamp": "2026-11-02T15:07:44.898Z",
  "uptime": 240.5,
  "database": {
    "driver": "PostgreSQL",
    "status": "connected"
  },
  "version": "1.0.0"
}
```

---

## 🧪 Automated Test Suites

The project includes unit and integration tests across both backend and frontend layers:

```bash
# Run all server and client test suites
npm run test

# Run backend API tests only (Vitest + Supertest)
npm run test:server

# Run frontend tests only (Vitest + React Testing Library)
npm run test:client
```

### Test Coverage Highlights:
- **Backend API (`server/src/__tests__/orders.test.ts`)**:
  - Valid Order ID & Email matching (200 OK)
  - Valid Order ID & Phone matching (200 OK)
  - Case-insensitive Order ID normalization
  - Non-existent Order ID (404 Not Found)
  - Existing Order ID with wrong email/phone (403 Verification Failed)
  - Missing required fields validation (400 Bad Request)
  - Simulated 500 error resilience handling
  - Database health check and demo orders retrieval
- **Frontend Components (`client/src/__tests__/App.test.tsx`)**:
  - Initial form rendering with demo badges and verification selectors
  - Required field client validation
  - 1-click demo button order retrieval and stage progression rendering
  - 404 error banner with troubleshooting suggestions
  - 403 verification mismatch alert with security notice

---

## 🔒 Security & Deployment Architecture

For an in-depth breakdown of production containerization, AWS ECS/Cloud Run deployment strategies, and secure environment variable management (AWS Secrets Manager, KMS, IAM least-privilege), please refer to:

👉 **[`DEPLOYMENT.md`](DEPLOYMENT.md)**

---

## 📁 Repository Structure

```
dukanoo/
├── client/                     # React + Vite + TypeScript Frontend
│   ├── src/
│   │   ├── components/         # Navbar, LookupForm, OrderTimeline, OrderItems, DeliveryCard, etc.
│   │   ├── services/api.ts     # Typed API client with error handling
│   │   ├── types.ts            # TypeScript domain interfaces
│   │   ├── App.tsx             # Root application orchestrator
│   │   └── __tests__/          # Frontend Vitest test suite
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Express.js + TypeScript Backend
│   ├── src/
│   │   ├── db/                 # PostgreSQL schema, migrations & seeders
│   │   ├── routes/             # REST API route handlers
│   │   ├── services/           # Order business logic & normalizers
│   │   ├── middleware/         # Rate limiting & centralized error handling
│   │   ├── app.ts              # Express application setup
│   │   └── __tests__/          # API Vitest test suite
│   ├── package.json
│   └── tsconfig.json
├── screenshots/                # Real captured application screenshots
│   ├── 01-order-lookup-mobile.png
│   ├── 02-order-timeline-delivered-desktop.png
│   ├── 03-order-timeline-dispatched-mobile.png
│   ├── 04-error-state-404-not-found.png
│   ├── 05-error-state-403-verification-failed.png
│   └── 06-error-state-500-server-error.png
├── Dockerfile                  # Production multi-stage Docker build
├── docker-compose.yml          # Local multi-container Docker composition
├── DEPLOYMENT.md               # Production deployment & security plan
├── README.md                   # Project overview & documentation
└── package.json                # Root orchestrator scripts
```

---

## ⚖️ License
MIT License. Developed for assessment demonstration purposes.
