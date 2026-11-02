# Dukanoo | Customer Order Tracking & Integration Platform

A production-grade, real-time customer order tracking interface built with **React.js**, **Node.js**, **Express.js**, and **PostgreSQL**.

Allows customers to track orders through every milestone in real time, inspect package items, view pricing breakdowns, interact with a live GPS delivery route map, edit courier instructions, simulate milestone progression, and create custom orders on the fly.

---

## 📸 Screenshots Showcase

### 1. Real-Time Order Timeline & Live Simulation Hub (Desktop View)
Full milestone progression through **Pending → Confirmed → Preparing → Dispatched → Delivered**, with the interactive **Live Simulation Engine** (SSE real-time sync, 1-click milestone advancement, auto-play progression, and stage switcher):

![Delivered Order Timeline](screenshots/07-dynamic-live-simulation-delivered.png)

---

### 2. Live GPS Courier Route Tracker & Real-Time Driver Info
Interactive dark-mode route map showing animated courier vehicle in transit, driver details (photo, vehicle, plate, 4.96 rating), live ETA countdown, simulated driver call/message modals, and real-time editable courier instructions:

![Live Route Tracker](screenshots/03-order-timeline-dispatched-mobile.png)

---

### 3. Mobile-First Order Lookup Screen
Clean, mobile-optimized lookup interface with verification tabs (Email, Phone, ZIP), quick 1-click demo order cards, and QA error state triggers:

![Order Lookup Screen](screenshots/01-order-lookup-mobile.png)

---

### 4. Dynamic Custom Order Creator
Create custom orders on the fly with custom customer names, addresses, items, and starting statuses to test the tracking engine in real-time:

![Custom Order Modal](screenshots/08-create-custom-order-modal.png)

---

### 5. Comprehensive Error Handling States

| HTTP 404: Order Not Found | HTTP 403: Verification Mismatch | HTTP 500: System Error & Retry |
| :---: | :---: | :---: |
| ![404 Not Found](screenshots/04-error-state-404-not-found.png) | ![403 Verification Failed](screenshots/05-error-state-403-verification-failed.png) | ![500 Server Error](screenshots/06-error-state-500-server-error.png) |
| *Clear feedback with troubleshooting tips and demo recovery button* | *Privacy security safeguard explaining required verification info* | *System outage alert with one-click retry button* |

---

## ⚡ Dynamic Capabilities & Key Features

1. **Live Progression Simulation Hub**:
   - **Advance Next Milestone**: 1-click button to progress orders through `pending` ➔ `confirmed` ➔ `preparing` ➔ `dispatched` ➔ `delivered`.
   - **Auto-Play Progression**: Hands-free mode that advances the order through its lifecycle every 5 seconds with an animated countdown ring.
   - **Direct Stage Jump**: Jump immediately to any milestone to test specific UI states.
   - **Reset Demo**: Restores baseline order state instantly.

2. **Server-Sent Events (SSE) Live Synchronization**:
   - Native SSE endpoint (`GET /api/orders/:orderId/stream`) keeps client state synchronized in real-time.
   - Stage changes, courier dispatches, and delivery note updates broadcast instantly across clients without manual page refresh.
   - Subtle animated toast alerts notify the customer whenever an order state updates.

3. **Interactive Courier GPS Route Tracker**:
   - Visual SVG map showing origin warehouse, delivery route, customer destination pin, and animated vehicle beacon.
   - Courier driver card with driver photo, name, rating, vehicle model, and license plate.
   - Interactive simulated "Call Driver" and "Message Driver" modals.

4. **Dynamic Delivery Instructions**:
   - Real-time customer delivery instructions editor (`PATCH /api/orders/:orderId/instructions`) with quick suggestions (*"Gate code #4012"*, *"Leave with concierge"*) that save directly to PostgreSQL.

5. **Dynamic Order Creation & Cancellation**:
   - **+ Create Custom Order**: Modal allowing reviewers to generate custom orders with custom items and addresses (`POST /api/orders`) and track them immediately.
   - **Cancel Order**: Cancel orders in `pending` or `confirmed` status with a reason selector and automatic refund confirmation (`POST /api/orders/:orderId/cancel`).

6. **Two-Factor Lookup & Security Verification**:
   - Requires **Order ID** (`ORD-XXXX-XXX`) + verification credential (**Email**, **Phone**, or **ZIP code**) to prevent order enumeration.
   - Rate limited with `express-rate-limit` (100 requests per 15 min per IP).

7. **Dual Database Architecture (PostgreSQL + In-Memory Fallback)**:
   - Relational PostgreSQL schema with foreign keys, JSONB columns, and indexes.
   - Seamless fallback to an in-memory repository if PostgreSQL is not active, guaranteeing zero setup friction on any machine.

---

## 🧪 Demo Orders for Reviewers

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

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/orders/lookup` | Look up order with two-factor verification (Email/Phone/ZIP) |
| `GET` | `/api/orders/:orderId` | Retrieve order details directly |
| `POST` | `/api/orders` | Dynamically create a custom order with custom items |
| `POST` | `/api/orders/:orderId/advance` | Dynamically advance order to next milestone |
| `PATCH` | `/api/orders/:orderId/status` | Explicitly update order status (`pending`, `confirmed`, `preparing`, `dispatched`, `delivered`, `cancelled`) |
| `PATCH` | `/api/orders/:orderId/instructions` | Update courier delivery instructions dynamically |
| `POST` | `/api/orders/:orderId/cancel` | Cancel an unfulfilled order with a reason |
| `POST` | `/api/orders/:orderId/reset` | Reset demo order back to baseline |
| `GET` | `/api/orders/:orderId/stream` | Server-Sent Events (SSE) live stream of order updates |
| `GET` | `/api/demo-orders` | List all demo orders with verification credentials |
| `GET` | `/api/health` | Health check endpoint returning database connection status |

---

## 🧪 Automated Test Suites

The project includes **20 automated tests** covering backend API routes and frontend client interactions:

```bash
# Run all server and client test suites
npm run test

# Run backend API tests only (Vitest + Supertest)
npm run test:server

# Run frontend tests only (Vitest + React Testing Library)
npm run test:client
```

### Test Coverage Highlights:
- **Backend API (`server/src/__tests__/orders.test.ts`) [14 Tests]**:
  - Two-factor order lookup by Email & Phone
  - Case-insensitive Order ID normalization
  - 404 Order Not Found handling
  - 403 Verification mismatch rejection
  - 400 Missing field validation
  - Simulated 500 error resilience
  - Dynamic milestone advancement (`POST /api/orders/:id/advance`)
  - Dynamic instruction updating (`PATCH /api/orders/:id/instructions`)
  - Dynamic custom order creation (`POST /api/orders`)
  - Order cancellation & protection against cancelling delivered orders
  - Order reset back to initial state
  - Health check & database connection
- **Frontend Components (`client/src/__tests__/App.test.tsx`) [6 Tests]**:
  - Initial form rendering with demo badges and verification selectors
  - Required field client validation
  - 1-click demo button order retrieval and stage progression rendering
  - Simulation Hub rendering with real-time controls
  - 404 error banner with troubleshooting suggestions
  - 403 verification mismatch alert with security notice
  - Custom order creation modal launch and form validation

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
│   │   │   ├── Navbar.tsx                   # Top bar with branding & + Create Order trigger
│   │   │   ├── LookupForm.tsx               # Two-factor order lookup & demo selectors
│   │   │   ├── SimulationHub.tsx            # Live interactive simulation & milestone engine
│   │   │   ├── OrderTimeline.tsx            # Visual progress stepper (Pending -> Delivered)
│   │   │   ├── CourierLiveMap.tsx           # GPS route map, vehicle marker & driver info
│   │   │   ├── DeliveryInstructionsCard.tsx # Dynamic courier notes editor
│   │   │   ├── OrderHeader.tsx              # Order metadata, status badge, print receipt
│   │   │   ├── OrderItems.tsx               # Product items, quantities & price breakdown
│   │   │   ├── DeliveryCard.tsx             # Shipping address & courier info
│   │   │   ├── SkeletonLoader.tsx           # Loading shimmer placeholder
│   │   │   ├── ErrorAlert.tsx               # 404, 403, 500 error cards with retry
│   │   │   ├── CreateOrderModal.tsx         # Dynamic custom order builder
│   │   │   ├── CancelOrderModal.tsx         # Order cancellation modal
│   │   │   └── SupportModal.tsx             # FAQ & customer support modal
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
│   ├── 07-dynamic-live-simulation-delivered.png
│   ├── 08-create-custom-order-modal.png
│   └── 09-custom-created-order-tracked.png
├── Dockerfile                  # Production multi-stage Docker build
├── docker-compose.yml          # Local multi-container Docker composition
├── DEPLOYMENT.md               # Production deployment & security plan
├── README.md                   # Project overview & documentation
└── package.json                # Root orchestrator scripts
```

---

## ⚖️ License
MIT License. Developed for assessment demonstration purposes.
