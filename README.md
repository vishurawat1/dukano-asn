# Dukanoo | Enterprise Customer Order Tracking Platform

A portfolio demonstration of a customer order tracking workflow built with **React**, **Node.js**, **Express**, and optional **PostgreSQL** persistence.

It demonstrates order lookup, shipment milestones, delivery instructions, sample invoicing, Server-Sent Events (SSE), and an interactive reviewer sandbox. Courier movement and delivery records are sample/demo data; this repository is not connected to a real carrier, payment processor, or production order system.

## Demo boundaries and security

- The included customer, courier, shipment, and payment records are synthetic demonstration data.
- Courier telemetry, proof-of-delivery details, tips, and returns are simulated application workflows, not live carrier or payment integrations.
- The backend can use PostgreSQL when configured, but it also has an in-memory fallback. In-memory changes are not durable across restarts and are not shared across multiple server instances.
- State-changing demo endpoints are disabled when `NODE_ENV=production`. For local interactive testing, set `DEMO_MUTATIONS_ENABLED=true` in `server/.env`.
- The demo mutation endpoints do not implement production staff authentication or authorization. Do not connect them to real customer data or expose them as a production order-management service.
- Use synthetic data only. Add real authentication, authorization, audit trails, and carrier/payment provider integrations before any production use.

---

## 📸 Screenshots Showcase

### 1. Customer Order Tracking (Desktop View)
Full milestone progression through **Order Placed → Payment Confirmed → Preparing Items → In Transit → Delivered**, with live courier GPS route tracking, ordered items breakdown, and delivery preferences:

![Customer Tracking Portal](screenshots/02-order-timeline-delivered-desktop.png)

---

### 2. Official Proof of Delivery (POD) & Courier Rating
Electronic delivery verification with digital signature, doorstep delivery photo preview, carrier confirmation code, and interactive 5-star courier review with tip:

![Proof of Delivery and Review](screenshots/12-proof-of-delivery-and-review.png)

---

### 3. Prepaid Return Merchandise Authorization (RMA) Modal
Instant 30-day return flow generating a prepaid carrier RMA barcode and printable return slip:

![Return Merchandise Authorization](screenshots/13-return-authorization-rma.png)

---

### 4. Live GPS Courier Navigation & Telemetry (Mobile View)
Mobile-first responsive interface showing the pulsing active milestone on **In Transit**, live road route with dynamic moving courier van marker, speed telemetry (`28 mph`), driver profile (*Michael Torres*, 4.96 rating), encrypted call/SMS modals, and persistent delivery instructions:

![Mobile In Transit View](screenshots/03-order-timeline-dispatched-mobile.png)

---

### 5. Instant Order Placement with Product Catalog
Interactive checkout modal featuring curated catalog products (Sony Headphones, Apple Watch Ultra 2, Keychron Keyboard), shipping speed selection, and real-time tax/shipping calculations:

![Place New Order](screenshots/08-create-custom-order-modal.png)

---

### 6. Customer Shipment Lookup (Mobile-First)
Clean, SSL-encrypted lookup interface with two-factor verification (Email, Phone, ZIP) and verified shipments directory:

![Shipment Lookup Screen](screenshots/01-order-lookup-mobile.png)

---

### 7. Official Commercial Tax Invoice & Print View
One-click **Tax Invoice** view (`INV-XXXX`) with itemized unit pricing, GST/VAT/EIN tax ID, billing/shipping breakdown, and print-ready PDF styling:

![Commercial Tax Invoice](screenshots/10-commercial-tax-invoice.png)

---

### 8. Reviewer Evaluation Toolkit (Floating Sandbox Drawer)
A discreet floating toolkit in the bottom-right corner allowing hiring reviewers to switch between all 5 order stages, advance milestones, trigger automated auto-play progression, test error edge cases, and inspect PostgreSQL database health without cluttering the customer experience:

![Reviewer Evaluation Toolkit](screenshots/11-reviewer-toolkit-open.png)

---

### 9. Robust Error Handling States

| HTTP 404: Shipment Not Found | HTTP 403: Verification Mismatch | HTTP 500: System Outage & Retry |
| :---: | :---: | :---: |
| ![404 Not Found](screenshots/04-error-state-404-not-found.png) | ![403 Verification Failed](screenshots/05-error-state-403-verification-failed.png) | ![500 Server Error](screenshots/06-error-state-500-server-error.png) |
| *Clear feedback with troubleshooting tips and format hints* | *Customer privacy safeguard requiring matching contact info* | *System outage alert with one-click retry button* |

---

## 💎 Production Architecture & Key Features

1. **Authentic E-Commerce Customer Experience**:
   - Clean, trustworthy UI designed with modern typography, subtle micro-interactions, and responsive cards.
   - Comprehensive package breakdown: Itemized images, SKUs, variants, quantities, unit prices, line totals, discounts (`WELCOME10`), estimated tax, and grand totals.
   - Print-ready commercial tax receipt (`window.print()`) with commercial tax registration details.
   - Interactive delivery alert preferences (SMS out-for-delivery alerts and email proof-of-delivery photo).

2. **Progression Order Timeline**:
   - Stepper visualizing all stages: `Order Placed` ➔ `Payment Confirmed` ➔ `Preparing Items` ➔ `In Transit` ➔ `Delivered`.
   - **Completed**: Solid emerald badge, checkmark icon, exact completion timestamp.
   - **Current**: Pulsing beacon ring, vibrant highlight badge, animated live indicator.
   - **Upcoming**: Muted outline, dashed line, estimated target date.
   - Chronological **Live Carrier & Warehouse Event Log** detailing facility scans and driver route updates.

3. **Interactive GPS Courier Route Tracker**:
   - Visual SVG map showing origin fulfillment warehouse, road route path, customer destination pin, and animated vehicle marker.
   - Courier driver card with driver photo, name, rating, vehicle model, and license plate.
   - Interactive simulated **"Call Driver"** and **"Message Driver"** modals.

4. **Dynamic Delivery Instructions**:
   - Real-time customer delivery instructions editor (`PATCH /api/orders/:orderId/instructions`) with quick suggestions (*"Gate code #4012"*, *"Leave with concierge"*) that save directly to PostgreSQL.

5. **Server-Sent Events (SSE) Live Synchronization**:
   - Native SSE endpoint (`GET /api/orders/:orderId/stream`) keeps client state synchronized in real-time.
   - Stage changes and delivery note updates broadcast instantly across clients without manual page refresh.

6. **Two-Factor Lookup & Security Verification**:
   - Requires **Order Number** (`ORD-XXXX-XXX`) + verification credential (**Email**, **Phone**, or **ZIP code**) to prevent order enumeration and unauthorized data leakage.
   - Rate limited with `express-rate-limit` (100 requests per 15 min per IP).

7. **Dual Database Architecture (PostgreSQL + In-Memory Fallback)**:
   - Relational PostgreSQL schema with foreign keys, JSONB columns, and indexes on `order_id`, `email`, and `phone`.
   - Seamless fallback to an in-memory repository if PostgreSQL is not active, guaranteeing zero setup friction on any machine.

8. **Reviewer Evaluation Toolkit (Floating Sandbox)**:
   - Discreet floating widget (`ReviewerSandbox.tsx`) giving evaluators instant control:
     - 1-click loading of all 5 sample order states.
     - "Advance Stage ➔" and "Auto-Play Progress" (advances milestones every 5s).
     - Instant triggers for `404 Not Found`, `403 Mismatch`, and `500 Server Error`.
     - "+ New Order" custom order generator.
     - Live PostgreSQL connection status.

---

## 📋 Sample Orders for Reviewers

You can test the application using any of the seeded sample orders below:

| Order ID | Stage Status | Customer Name | Verification Email | Verification Phone | Order Total | Highlights |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ORD-7821-DEL` | **Delivered** | Sarah Jenkins | `sarah.jenkins@example.com` | `(555) 234-5678` | $275.80 | All 5 stages complete, FedEx delivery proof |
| `ORD-6542-DIS` | **In Transit** | Marcus Chen | `marcus.chen@example.com` | `(555) 876-5432` | $327.63 | In transit with DHL courier (4 stops away) |
| `ORD-4109-PRE` | **Preparing** | Elena Rostova | `elena.rostova@example.com` | `(555) 432-1098` | $120.57 | Picked from warehouse, packaging in progress |
| `ORD-3320-CNF` | **Confirmed** | David Kim | `david.kim@example.com` | `(555) 321-7654` | $95.38 | Payment verified, inventory allocated |
| `ORD-1098-PEN` | **Processing** | Chloe Dupont | `chloe.dupont@example.com` | `(555) 901-2345` | $41.68 | Awaiting bank clearance / fraud review |

---

## 🚀 Quick Start & Setup Instructions

### Prerequisites
- **Node.js** v18+ (tested on Node v20, v22, v26)
- **npm** v9+
- *Optional*: Local **PostgreSQL** (if not running, the application gracefully switches to the bundled in-memory repository with zero configuration needed)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/vishurawat1/dukano-asn.git
cd dukanoo

# Installs root, server, and client dependencies in one command
npm run install:all
```

### 2. Database Setup (Optional)
If you have PostgreSQL running locally:
```bash
# Creates schema tables and seeds sample orders
npm run db:setup
```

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
docker compose up --build
# Open the app at http://localhost:5005
```

---

## 📡 API Documentation

### Base URL: `/api`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/orders/lookup` | Look up order with two-factor verification (Email/Phone/ZIP) |
| `GET` | `/api/orders/:orderId` | Retrieve order details directly |
| `POST` | `/api/orders` | Create a custom order dynamically with curated catalog line items |
| `POST` | `/api/orders/:orderId/advance` | Dynamically advance order to next lifecycle milestone |
| `PATCH` | `/api/orders/:orderId/status` | Explicitly update order status (`pending`, `confirmed`, `preparing`, `dispatched`, `delivered`, `cancelled`) |
| `PATCH` | `/api/orders/:orderId/instructions` | Update courier delivery instructions dynamically |
| `POST` | `/api/orders/:orderId/feedback` | Submit 5-star courier rating, driver tip, and verified delivery review |
| `POST` | `/api/orders/:orderId/return` | Request 30-day Return Merchandise Authorization (RMA) with dropoff barcode |
| `POST` | `/api/orders/:orderId/cancel` | Cancel an unfulfilled order with a reason |
| `POST` | `/api/orders/:orderId/reset` | Reset sample order back to baseline |
| `GET` | `/api/orders/:orderId/stream` | Server-Sent Events (SSE) live stream of order updates |
| `GET` | `/api/demo-orders` | List sample orders with verification credentials for testing |
| `GET` | `/api/health` | Health check endpoint returning database connection status |

---

## 🧪 Automated Test Suites

The project includes **23 automated tests** covering backend API routes and frontend client interactions:

```bash
# Run all server and client test suites
npm run test

# Run backend API tests only (Vitest + Supertest)
npm run test:server

# Run frontend tests only (Vitest + React Testing Library)
npm run test:client
```

### Test Coverage Highlights:
- **Backend API (`server/src/__tests__/orders.test.ts`) [16 Tests]**:
  - Two-factor order lookup by Email & Phone
  - Case-insensitive Order ID normalization
  - 404 Order Not Found handling
  - 403 Verification mismatch rejection
  - 400 Missing field validation
  - Simulated 500 error resilience
  - Dynamic milestone advancement (`POST /api/orders/:id/advance`)
  - Dynamic instruction updating (`PATCH /api/orders/:id/instructions`)
  - Dynamic custom order creation (`POST /api/orders`)
  - Delivery feedback & driver tip recording (`POST /api/orders/:id/feedback`)
  - Return Merchandise Authorization generation (`POST /api/orders/:id/return`)
  - Order cancellation & protection against cancelling delivered orders
  - Order reset back to initial state
  - Health check & PostgreSQL connection status
- **Frontend Components (`client/src/__tests__/App.test.tsx`) [7 Tests]**:
  - Initial form rendering with sample order selectors
  - Required field client validation
  - 1-click sample button order retrieval and stage progression rendering
  - Reviewer Toolkit rendering
  - 404 error banner with troubleshooting suggestions
  - 403 verification mismatch alert with security notice
  - Custom order creation modal launch and form validation
  - Official Proof of Delivery (POD) card and feedback experience rendering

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
│   │   ├── components/
│   │   │   ├── Navbar.tsx                   # Top bar with branding & New Order trigger
│   │   │   ├── LookupForm.tsx               # Two-factor order lookup & quick access directory
│   │   │   ├── OrderTimeline.tsx            # Visual progress stepper (Pending -> Delivered)
│   │   │   ├── CourierLiveMap.tsx           # GPS route map, animated vehicle & telemetry
│   │   │   ├── ProofOfDeliveryCard.tsx      # Official POD verification, e-signature & feedback
│   │   │   ├── ReturnModal.tsx              # 30-day RMA return flow & dropoff barcode
│   │   │   ├── DeliveryInstructionsCard.tsx # Real-time courier notes editor
│   │   │   ├── NotificationPreferencesCard.tsx # SMS & email delivery alert toggles
│   │   │   ├── OrderHeader.tsx              # Order metadata, status badge, invoice trigger
│   │   │   ├── OrderItems.tsx               # Product items, quantities & price breakdown
│   │   │   ├── DeliveryCard.tsx             # Shipping address & courier info
│   │   │   ├── InvoiceModal.tsx             # Commercial tax invoice & print PDF view
│   │   │   ├── ReviewerSandbox.tsx          # Floating Reviewer evaluation toolkit
│   │   │   ├── SkeletonLoader.tsx           # Loading shimmer placeholder
│   │   │   ├── ErrorAlert.tsx               # 404, 403, 500 error cards with retry
│   │   │   ├── CreateOrderModal.tsx         # Product catalog checkout & order generator
│   │   │   ├── CancelOrderModal.tsx         # Order cancellation modal
│   │   │   └── SupportModal.tsx             # Concierge support & FAQ modal
│   │   ├── services/api.ts                  # Typed API client with SSE stream support
│   │   ├── types.ts                         # TypeScript domain interfaces
│   │   ├── App.tsx                          # Root application orchestrator
│   │   └── __tests__/                       # Frontend Vitest test suite
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Express.js + TypeScript Backend
│   ├── src/
│   │   ├── db/                              # PostgreSQL schema, migrations & seeders
│   │   ├── routes/orders.ts                 # REST API & SSE route handlers
│   │   ├── services/orderService.ts         # Order business logic, SSE emitter & normalizers
│   │   ├── middleware/                      # Rate limiting & centralized error handling
│   │   ├── app.ts                           # Express application setup
│   │   └── __tests__/                       # API Vitest test suite
│   ├── package.json
│   └── tsconfig.json
├── screenshots/                # Real captured application screenshots
│   ├── 01-order-lookup-mobile.png
│   ├── 02-order-timeline-delivered-desktop.png
│   ├── 03-order-timeline-dispatched-mobile.png
│   ├── 04-error-state-404-not-found.png
│   ├── 05-error-state-403-verification-failed.png
│   ├── 06-error-state-500-server-error.png
│   ├── 08-create-custom-order-modal.png
│   ├── 10-commercial-tax-invoice.png
│   ├── 11-reviewer-toolkit-open.png
│   ├── 12-proof-of-delivery-and-review.png
│   └── 13-return-authorization-rma.png
├── Dockerfile                  # Production multi-stage Docker build
├── docker-compose.yml          # Local multi-container Docker composition
├── DEPLOYMENT.md               # Production deployment & security plan
├── README.md                   # Project overview & documentation
└── package.json                # Root orchestrator scripts
```
│   │   ├── middleware/                      # Rate limiting & centralized error handling
│   │   ├── app.ts                           # Express application setup
│   │   └── __tests__/                       # API Vitest test suite
│   ├── package.json
│   └── tsconfig.json
├── screenshots/                # Real captured application screenshots
│   ├── 01-order-lookup-mobile.png
│   ├── 02-order-timeline-delivered-desktop.png
│   ├── 03-order-timeline-dispatched-mobile.png
│   ├── 04-error-state-404-not-found.png
│   ├── 05-error-state-403-verification-failed.png
│   ├── 06-error-state-500-server-error.png
│   ├── 10-commercial-tax-invoice.png
│   └── 11-reviewer-toolkit-open.png
├── Dockerfile                  # Production multi-stage Docker build
├── docker-compose.yml          # Local multi-container Docker composition
├── DEPLOYMENT.md               # Production deployment & security plan
├── README.md                   # Project overview & documentation
└── package.json                # Root orchestrator scripts
```

---

## ⚖️ License
MIT License. Developed for technical assessment demonstration.
