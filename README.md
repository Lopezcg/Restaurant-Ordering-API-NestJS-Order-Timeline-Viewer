# Restaurant Ordering System

A complete restaurant ordering system with a NestJS REST API and event sourcing timeline viewer.

## 🚀 Quick Start

**Prerequisites:** Docker Desktop + Node.js 18.x

```bash
# 1. Start MongoDB
cd restaurant-api
docker-compose up -d

# 2. Install dependencies and seed database
npm install
npm run seed

# 3. Start backend
npm run start:dev

# 4. Start frontend (new terminal)
cd ../ui-restaurant
npm install
npm run dev
```

**Access:**
- 🎨 Frontend UI: http://localhost:5173
- 🔧 API: http://localhost:3000
- 🗄️ Database UI: http://localhost:8081

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [How to Run Locally](#how-to-run-locally)
- [How to Test](#how-to-test)
- [Seed / Sample Data](#seed--sample-data)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### Required Software

1. **Node.js** v18.x or higher
   - Download: https://nodejs.org/
   - Verify installation: `node --version`
   - Package manager: **npm** (comes with Node.js)
   - Required for both backend API and frontend UI

2. **Docker Desktop**
   - Download: https://www.docker.com/products/docker-desktop
   - Required for MongoDB and Mongo Express
   - Verify installation: `docker --version`

3. **Git** (for cloning the repository)
   - Download: https://git-scm.com/

### System Requirements

- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 2GB free space
- **OS**: Windows 10/11, macOS, or Linux

## ⚙️ Environment Setup

### Quick Start (Recommended for Reviewers)

**Using Docker (Easiest - No Node.js installation needed):**

```bash
# 1. Navigate to backend
cd restaurant-api

# 2. Start everything (MongoDB + API)
docker-compose up --build

# 3. In a new terminal, seed the database
docker exec -it restaurant-api npx ts-node src/seed.ts

# 4. Navigate to frontend and start it
cd ../ui-restaurant
npm install
npm run dev
```

**API running on:** http://localhost:3000  
**Frontend running on:** http://localhost:5173  
**Database UI (Mongo Express):** http://localhost:8081

---

### Manual Setup (Alternative - Requires Node.js 18.x)

**1. Backend Setup**

Navigate to the backend directory:

```bash
cd restaurant-api
```

#### Install Dependencies

```bash
npm install
```

#### Environment Variables

Create a `.env` file in the `restaurant-api` directory:

```bash
cp .env.example .env
```

**`.env` file contents:**

```env
# MongoDB Configuration (Required)
MONGODB_URI=mongodb://admin:password123@localhost:27017/restaurant?authSource=admin

# Application Port (Optional - defaults to 3000)
PORT=3000

# Node Environment (Optional - defaults to development)
NODE_ENV=development
```

**Environment Variables Reference:**

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MONGODB_URI` | ✅ Yes | - | MongoDB connection string |
| `PORT` | ❌ No | 3000 | API server port |
| `NODE_ENV` | ❌ No | development | Environment (development/production) |

### 3. Create .env.example

The `.env.example` file (already included):

```env
# MongoDB Configuration
MONGODB_URI=mongodb://admin:password123@localhost:27017/restaurant?authSource=admin

# Application Port
PORT=3000

# Node Environment
NODE_ENV=development
```

## 🚀 How to Run Locally

### Step 1: Start Docker Services (MongoDB)

**From the `restaurant-api` directory:**

```bash
docker-compose up -d
```

This starts:
- **MongoDB**: Port `27017` (Database)
- **Mongo Express**: Port `8081` (Database Admin UI)

**Verify services are running:**

```bash
docker-compose ps
```

You should see:
```
NAME                IMAGE                 STATUS    PORTS
mongodb             mongo:7               Up        0.0.0.0:27017->27017/tcp
mongo-express       mongo-express         Up        0.0.0.0:8081->8081/tcp
```

### Step 2: Seed the Database

**Still in `restaurant-api` directory:**

```bash
npm run seed
```

Expected output:
```
🌱 Starting database seed...
✅ Cleared existing menu data
✅ Inserted 7 products in 2 categories
   - 2 products with 3 modifier groups (Protein, Toppings, Sauces)
   - 5 simple products
🎉 Database seed completed successfully!
```

### Step 3: Start the Backend API

**Choose one of the following:**

#### Option A: Regular Development Server (Recommended)

```bash
npm run start:dev
```

#### Option B: Serverless Offline (AWS Lambda Simulation)

```bash
npm run serverless
```

**Expected output:**

```
[Nest] 12345  - LOG [NestFactory] Starting Nest application...
[Nest] 12345  - LOG [NestApplication] Nest application successfully started
Application is running on: http://localhost:3000
```

### Step 4: Start the Frontend UI (Optional)

**Open a new terminal and navigate to the UI directory:**

```bash
cd ../ui-restaurant
npm install
npm run dev
```

**Expected output:**

```
VITE vX.X.X  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 5: Verify Everything is Running

Open your browser:

- **API**: http://localhost:3000/menu
- **UI**: http://localhost:5173 (if you started it)

Or use curl:

```bash
# Check API health
curl http://localhost:3000

# Get menu
curl http://localhost:3000/menu
```

## 🧪 How to Test

### Run All Tests

```bash
cd restaurant-api
npm test
```

**Expected Result:**
```
Test Suites: 3 passed, 3 total
Tests:       22 passed, 22 total
✅ All tests passing!
```

### Run Specific Test Suites

The 3 required tests (all passing):

```bash
# Test 1: Pricing/Service Fee Logic (11 tests)
npm test -- pricing.service.spec.ts

# Test 2: Idempotent POST /orders (6 tests)  
npm test -- idempotency.spec.ts

# Test 3: Modifier Max Validation (5 tests)
npm test -- modifier-validation.spec.ts
```

### Run Tests with Coverage

```bash
npm run test:cov
```

**Coverage report will be generated in `coverage/` directory.**

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Test Environment Setup

**No additional setup required!** All tests use mocked dependencies and don't require a running database.

The tests validate:
- ✅ **Pricing Logic**: Service fee (10%), tax (8%), rounding, validation
- ✅ **Idempotency**: Duplicate key handling, race conditions, MongoDB TTL
- ✅ **Modifier Validation**: Min/max selections, required groups, error handling

For manual API testing:

1. Ensure MongoDB is running (`docker-compose up -d`)
2. Seed the database (`npm run seed`)
3. Start the API (`npm run start:dev`)
4. Use the API endpoints or UI

## 🌱 Seed / Sample Data

### Quick Seed

```bash
cd restaurant-api
npm run seed
```

### What Gets Seeded

The seed script populates:

- **7 Products** across 2 categories:
  - **Main Dishes** (5 products):
    1. Build Your Own Bowl ($12.99) - with Protein, Toppings, Sauces
    2. Classic Burrito ($10.99) - with Protein, Toppings, Sauces
    3. Caesar Salad ($8.99)
    4. Veggie Wrap ($7.99)
    5. Grilled Chicken Sandwich ($9.99)
  - **Sides & Drinks** (2 products):
    6. French Fries ($3.99)
    7. Soft Drink ($2.99)

### Verify Seeded Data

#### Option 1: Using the API

```bash
curl http://localhost:3000/menu | json_pp
```

#### Option 2: Using Mongo Express (Database UI)

1. Open browser: http://localhost:8081
2. Login: `admin` / `pass`
3. Navigate: `restaurant` database → `categories` collection

### Re-seed Database

If you need to reset the data:

```bash
npm run seed
```

**Note:** This will clear existing menu data and re-insert fresh data.

## 📁 Project Structure

```
Restaurant Ordering API (NestJS) + Order Timeline Viewer/
│
├── restaurant-api/              # Backend API (NestJS)
│   ├── src/
│   │   ├── common/             # Shared utilities (PII masking)
│   │   ├── events/             # Event bus & event types
│   │   ├── menu/               # Menu module
│   │   ├── orders/             # Orders module
│   │   ├── pricing/            # Pricing service
│   │   ├── timeline/           # Timeline module
│   │   ├── app.module.ts       # Root module
│   │   ├── main.ts             # Application entry point
│   │   ├── lambda.ts           # AWS Lambda handler
│   │   └── seed.ts             # Database seeding script
│   │
│   ├── test/                   # E2E tests
│   ├── docker-compose.yml      # MongoDB & Mongo Express
│   ├── serverless.yml          # Serverless Framework config
│   ├── .env.example            # Environment variables template
│   ├── package.json            # Dependencies & scripts
│   └── README.md               # Backend documentation
│
├── ui-restaurant/              # Frontend UI (React + Vite)
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── MenuView.tsx    # Menu display
│   │   │   ├── OrderBuilder.tsx # Order creation
│   │   │   ├── OrderStatus.tsx  # Status display
│   │   │   └── Timeline.tsx     # Event timeline
│   │   ├── App.tsx             # Main app component
│   │   ├── App.css             # Styles
│   │   └── main.tsx            # Entry point
│   │
│   ├── .env.example            # Environment variables template
│   ├── package.json            # Dependencies & scripts
│   └── README.md               # Frontend documentation
│
└── README.md                   # This file
```

## 🌐 Ports Used

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| **Backend API** | 3000 | http://localhost:3000 | NestJS REST API |
| **Frontend UI** | 5173 | http://localhost:5173 | React application |
| **MongoDB** | 27017 | mongodb://localhost:27017 | Database |
| **Mongo Express** | 8081 | http://localhost:8081 | Database Admin UI |

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

### Available Endpoints

#### Menu

```bash
# Get full menu
GET /menu
```

#### Orders

```bash
# Create order
POST /orders
Content-Type: application/json
Idempotency-Key: optional-unique-key

{
  "items": [
    {
      "itemId": "item-1",
      "modifierGroups": [
        {
          "groupId": "mg-protein",
          "selectedOptions": [{ "optionId": "opt-chicken" }]
        }
      ]
    }
  ]
}

# Get all orders
GET /orders

# Get specific order
GET /orders/:id

# Get order timeline (paginated)
GET /orders/:orderId/timeline?page=1&pageSize=50
```

#### Timeline

```bash
# Get timeline for order
GET /timeline/:orderId?page=1&pageSize=50
```

### Example API Calls

#### Create an Order

```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: my-unique-key-123" \
  -d '{
    "items": [
      {
        "itemId": "item-1",
        "modifierGroups": [
          {
            "groupId": "mg-protein",
            "selectedOptions": [{ "optionId": "opt-steak" }]
          },
          {
            "groupId": "mg-toppings",
            "selectedOptions": [
              { "optionId": "opt-cheese" },
              { "optionId": "opt-guac" }
            ]
          }
        ]
      }
    ]
  }'
```

#### Get Order Timeline

```bash
curl "http://localhost:3000/orders/{orderId}/timeline?page=1&pageSize=10"
```

## 🔍 Troubleshooting

### MongoDB Connection Issues

**Problem:** Cannot connect to MongoDB

**Solution:**

```bash
# Check if Docker containers are running
docker-compose ps

# Restart containers
docker-compose down
docker-compose up -d

# Check container logs
docker-compose logs mongodb
```

### Port Already in Use

**Problem:** Port 3000 is already in use

**Solution 1:** Change the port in `.env`

```env
PORT=3001
```

**Solution 2:** Kill the process using port 3000

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

### Seed Script Fails

**Problem:** `npm run seed` fails

**Solution:**

1. Ensure MongoDB is running:
   ```bash
   docker-compose up -d
   ```

2. Check MongoDB connection:
   ```bash
   docker-compose logs mongodb
   ```

3. Verify `.env` file has correct `MONGODB_URI`

### Build Errors

**Problem:** TypeScript compilation errors

**Solution:**

```bash
# Clean and reinstall dependencies
rm -rf node_modules package-lock.json dist
npm install
npm run build
```

### Tests Failing

**Problem:** Tests are failing

**Solution:**

```bash
# Clear Jest cache
npm test -- --clearCache

# Run tests with verbose output
npm test -- --verbose
```

## 📖 Additional Documentation

For detailed documentation, see:

- [Backend README](./restaurant-api/README.md) - API documentation
- [SEEDING.md](./restaurant-api/SEEDING.md) - Database seeding guide
- [TIMELINE.md](./restaurant-api/TIMELINE.md) - Timeline API documentation
- [NON-FUNCTIONAL.md](./restaurant-api/NON-FUNCTIONAL.md) - Non-functional requirements
- [SERVERLESS.md](./restaurant-api/SERVERLESS.md) - AWS Lambda deployment guide

## 🎯 Quick Start Summary


```bash
# 1. Prerequisites: Install Node.js 18+ and Docker Desktop

# 2. Setup Backend
cd restaurant-api
npm install
cp .env.example .env
docker-compose up -d
npm run seed
npm run start:dev

# 3. Setup Frontend (in new terminal)
cd ../ui-restaurant
npm install
cp .env.example .env
npm run dev

# 4. Access the application
# API: http://localhost:3000
# UI:  http://localhost:5173

# 5. Run tests (all 22 tests passing)
cd ../restaurant-api
npm test
```

**Expected Test Results:**
```
Test Suites: 3 passed, 3 total
Tests:       22 passed, 22 total
✅ All 3 required tests passing!
```

**The application will be running:**
- **Backend API**: http://localhost:3000
- **Frontend UI**: http://localhost:5173
- **Database Admin**: http://localhost:8081 (admin/pass)


