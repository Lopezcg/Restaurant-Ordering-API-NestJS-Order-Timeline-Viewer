# 🏗️ Restaurant Ordering System - Complete Architecture Documentation

**Version:** 1.0  
**Last Updated:** March 2026  
**Tech Stack:** NestJS 11 + MongoDB 7 + React 18

This comprehensive guide explains every aspect of the Restaurant Ordering API and Timeline Viewer system.

## 📋 Table of Contents

- [System Overview](#system-overview)
- [Architecture Patterns](#architecture-patterns)
- [Technology Stack](#technology-stack)
- [Backend Architecture](#backend-architecture)
- [Frontend Architecture](#frontend-architecture)
- [Module Deep Dive](#module-deep-dive)
- [Data Flow & Workflows](#data-flow--workflows)
- [Database Design](#database-design)
- [API Reference](#api-reference)
- [Security & Best Practices](#security--best-practices)
- [Testing Strategy](#testing-strategy)
- [Deployment](#deployment)
- [Performance Optimization](#performance-optimization)

## 🎯 System Overview

### What This System Does

The Restaurant Ordering System is a **full-stack application** that enables:

1. **Menu Browsing** - Dynamic menu with categories, items, and customizable modifiers
2. **Order Creation** - Build custom orders with modifier selections and server-side validation
3. **Order Processing** - Async status updates simulating kitchen workflow (pending → confirmed → preparing → ready)
4. **Event Timeline** - Complete audit trail of all order events using event sourcing
5. **Real-time Updates** - UI polls for status changes and displays order progress

### Business Value

- ✅ **Food safety compliance** - Complete order history and audit trail
- ✅ **Customer transparency** - Real-time order status updates
- ✅ **Revenue protection** - Server-side pricing prevents manipulation
- ✅ **Reliability** - Idempotency prevents duplicate orders
- ✅ **Privacy compliance** - PII masking in logs protects customer data

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                   React Frontend (Port 5173)                 │
│  ┌──────────────┬──────────────┬──────────────────────┐    │
│  │ Menu Viewer  │Order Builder │ Timeline Viewer      │    │
│  └──────────────┴──────────────┴──────────────────────┘    │
└──────────────────────┬──────────────────────────────────────┘
                       │ REST API (HTTP)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              NestJS Backend (Port 3000)                      │
│  ┌────────┬─────────┬─────────┬──────────┬──────────┐      │
│  │  Menu  │ Orders  │ Pricing │ Timeline │  Events  │      │
│  │ Module │ Module  │ Module  │  Module  │  Module  │      │
│  └────────┴─────────┴─────────┴──────────┴──────────┘      │
└──────────────────────┬──────────────────────────────────────┘
                       │ Mongoose ODM
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              MongoDB Database (Port 27017)                   │
│  ┌────────────┬──────────────┬────────────────────────┐    │
│  │ categories │    orders    │   timelineevents       │    │
│  │(menu data) │(orders)      │ (event sourcing)       │    │
│  └────────────┴──────────────┴────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## 🎨 Architecture Patterns

This system implements several enterprise-grade architectural patterns:

### 1. **Clean Architecture (Hexagonal Architecture)**

The codebase follows Clean Architecture principles with clear separation of concerns:

```
┌──────────────────────────────────────────────────┐
│          Presentation Layer (Controllers)        │
│              HTTP/REST Endpoints                 │
└────────────────┬─────────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────────┐
│        Application Layer (Use Cases)             │
│    CreateOrder, UpdateStatus, GetOrders          │
└────────────────┬─────────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────────┐
│          Domain Layer (Entities)                 │
│        Order, MenuItem, TimelineEvent            │
└────────────────┬─────────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────────┐
│      Infrastructure Layer (Repositories)         │
│         MongoDB, Event Bus, Services             │
└──────────────────────────────────────────────────┘
```

**Implementation Example:**

```typescript
// Use Case (Application Layer)
@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject('IOrderRepository') private orderRepository: IOrderRepository, // ✅ Interface
    private menuService: MenuService,
    private eventBus: EventBusService,
  ) {}

  async execute(dto: CreateOrderDto): Promise<string> {
    // Business logic here
  }
}

// Repository Interface (Domain Layer)
export interface IOrderRepository {
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  updateStatus(id: string, status: OrderStatus): Promise<void>;
}

// Repository Implementation (Infrastructure Layer)
@Injectable()
export class MongoOrderRepository implements IOrderRepository {
  constructor(@InjectModel(Order.name) private model: Model<Order>) {}
  
  async create(order: Order): Promise<Order> {
    return this.model.create(order);
  }
}
```

**Benefits:**
- ✅ Testable - Can mock interfaces
- ✅ Flexible - Easy to swap implementations
- ✅ Maintainable - Clear dependencies

### 2. **Domain-Driven Design (DDD)**

Business logic organized by domain modules:

```
src/
├── menu/          # Menu Domain - Product catalog
│   ├── entities/         # Category, MenuItem (Domain models)
│   ├── menu.service.ts   # Menu business logic
│   └── menu.data.ts      # Seed data
│
├── orders/        # Orders Domain - Order management
│   ├── entities/         # Order (Domain model)
│   ├── dto/              # Data transfer objects
│   ├── use-cases/        # Business operations
│   │   ├── create-order.use-case.ts
│   │   ├── update-order-status.use-case.ts
│   │   └── get-all-orders.use-case.ts
│   ├── repositories/     # Data persistence abstraction
│   │   ├── order.repository.interface.ts
│   │   └── mongo-order.repository.ts
│   └── orders.service.ts # Orchestration
│
├── pricing/       # Pricing Domain - Financial calculations
│   └── pricing.service.ts
│
├── timeline/      # Timeline Domain - Event history
│   ├── entities/         # TimelineEvent
│   └── timeline.service.ts
│
└── events/        # Events Domain - Event bus
    └── event-bus.service.ts
```

**Why DDD?**
- Each domain is self-contained
- Clear boundaries between business concerns
- Ubiquitous language (Order, Menu, Timeline)
- Scalable - Can extract domains to microservices later

### 3. **Event Sourcing**

All order state changes captured as immutable events:

```typescript
// Timeline of events for an order
[
  { type: 'CART_ITEM_ADDED', timestamp: '10:00:00', payload: { itemId: '1' } },
  { type: 'CART_ITEM_ADDED', timestamp: '10:00:05', payload: { itemId: '2' } },
  { type: 'PRICING_CALCULATED', timestamp: '10:00:10', payload: { total: 1543 } },
  { type: 'ORDER_PLACED', timestamp: '10:00:15', payload: { orderId: 'abc' } },
  { type: 'ORDER_STATUS_CHANGED', timestamp: '10:01:00', payload: { status: 'confirmed' } },
  { type: 'ORDER_STATUS_CHANGED', timestamp: '10:05:00', payload: { status: 'preparing' } },
  { type: 'ORDER_STATUS_CHANGED', timestamp: '10:10:00', payload: { status: 'ready' } }
]
```

**Event Flow:**

```typescript
// 1. Service emits event
this.eventBus.emitEvent(
  EventType.ORDER_PLACED,
  orderId,
  userId,
  EventSource.API,
  { order },
  correlationId
);

// 2. Timeline service listens and stores
@OnEvent(EventType.ORDER_PLACED)
async handleOrderPlaced(event: OrderEvent) {
  await this.timelineEventModel.create({
    eventId: uuidv4(),
    orderId: event.orderId,
    type: event.type,
    payload: event.payload,
    timestamp: new Date().toISOString()
  });
}

// 3. Client queries timeline
GET /timeline/:orderId
→ Returns all events for that order
```

**Benefits:**
- ✅ Complete audit trail - "What happened to my order?"
- ✅ Debugging - Replay events to reproduce issues
- ✅ Analytics - Track user behavior patterns
- ✅ Compliance - Food safety regulations require event logs

### 4. **CQRS (Command Query Responsibility Segregation)**

Separation of write and read operations:

```typescript
// COMMAND (Write) - Mutates state
POST /orders
  ↓
CreateOrderUseCase.execute()
  ↓
orderRepository.create()
  ↓
Emits events
  ↓
Returns 202 Accepted

// QUERY (Read) - Retrieves state
GET /orders/:id
  ↓
GetOrderByIdUseCase.execute()
  ↓
orderRepository.findById()
  ↓
Returns order data

GET /timeline/:orderId
  ↓
TimelineService.getOrderTimeline()
  ↓
timelineRepository.findByOrderId()
  ↓
Returns event list (read-optimized)
```

**Why CQRS?**
- Orders are write-heavy (creating, updating status)
- Timeline is read-heavy (users checking order status)
- Can optimize databases separately (MongoDB for writes, could add Redis for reads)
- Scalability - Can scale read and write paths independently

### 5. **Repository Pattern**

Abstracts data access behind interfaces:

```typescript
// Interface (contracts)
export interface IOrderRepository {
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findAll(): Promise<Order[]>;
  updateStatus(id: string, status: OrderStatus): Promise<void>;
}

// MongoDB Implementation
@Injectable()
export class MongoOrderRepository implements IOrderRepository {
  constructor(@InjectModel(Order.name) private orderModel: Model<Order>) {}

  async create(order: Order): Promise<Order> {
    return this.orderModel.create(order);
  }

  async findById(id: string): Promise<Order | null> {
    return this.orderModel.findOne({ id }).exec();
  }
}

// Could easily swap to PostgreSQL, DynamoDB, etc.
export class PostgresOrderRepository implements IOrderRepository {
  // Different implementation, same interface
}
```

**Benefits:**
- ✅ Testable - Mock repository in tests
- ✅ Database agnostic - Easy to migrate
- ✅ Single Responsibility - Service doesn't know about DB details

### 6. **Dependency Injection (DI)**

NestJS's powerful DI container manages dependencies:

```typescript
// 1. Define interface token
export const ORDER_REPOSITORY = 'IOrderRepository';

// 2. Register in module
@Module({
  providers: [
    {
      provide: ORDER_REPOSITORY,
      useClass: MongoOrderRepository, // ✅ Can swap implementations
    },
    CreateOrderUseCase,
  ],
})
export class OrdersModule {}

// 3. Inject in use case
@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY) private repository: IOrderRepository,
  ) {}
}
```

**Testing Benefits:**

```typescript
// Easy to mock in tests
const mockRepository = {
  create: jest.fn().mockResolvedValue(mockOrder),
};

const module = await Test.createTestingModule({
  providers: [
    CreateOrderUseCase,
    { provide: ORDER_REPOSITORY, useValue: mockRepository },
  ],
}).compile();
```

## 💻 Technology Stack

### Backend Stack

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **NestJS** | 11.x | Backend framework | Enterprise-grade, TypeScript-first, modular architecture |
| **Node.js** | 18.x | Runtime | Fast, async I/O, large ecosystem |
| **TypeScript** | 5.x | Language | Type safety, better IDE support, fewer bugs |
| **MongoDB** | 7.x | Database | Flexible schema, great for document-based data |
| **Mongoose** | 9.x | ODM | Schema validation, middleware, query builder |
| **class-validator** | 0.14.x | Validation | Decorator-based validation for DTOs |
| **class-transformer** | 0.5.x | Transformation | Transform plain objects to class instances |
| **EventEmitter2** | 6.x | Event bus | In-memory pub/sub for event sourcing |
| **uuid** | 10.x | ID generation | Unique identifiers for orders and events |
| **Jest** | 29.x | Testing | Unit & integration tests |

### Frontend Stack

| Technology | Version | Purpose | Why Chosen |
|------------|---------|---------|------------|
| **React** | 18.x | UI framework | Component-based, declarative, popular |
| **TypeScript** | 5.x | Language | Type safety for frontend code |
| **Vite** | 5.x | Build tool | Fast dev server, optimized builds |
| **Tailwind CSS** | 3.x | Styling | Utility-first, responsive, fast development |

### Infrastructure

| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization (MongoDB) |
| **Docker Compose** | Local development environment |
| **Serverless Framework** | AWS Lambda deployment |
| **AWS Lambda** | Serverless compute (production deployment) |
| **Git** | Version control |

## 🏛️ Backend Architecture

### Application Structure

```
restaurant-api/
├── src/
│   ├── common/                    # Shared utilities
│   │   └── pii-mask.util.ts      # PII masking for logs
│   │
│   ├── events/                    # Event Bus Module
│   │   ├── event-bus.service.ts  # Event publisher
│   │   ├── event.types.ts        # Event type definitions
│   │   └── events.module.ts      # Module config
│   │
│   ├── idempotency/              # Idempotency Module
│   │   ├── idempotency-key.schema.ts    # MongoDB schema
│   │   ├── idempotency.service.ts       # Key management
│   │   └── idempotency.module.ts        # Module config
│   │
│   ├── menu/                     # Menu Module
│   │   ├── entities/
│   │   │   └── menu.entity.ts    # Category & MenuItem schemas
│   │   ├── menu.controller.ts    # GET /menu
│   │   ├── menu.service.ts       # Menu business logic
│   │   ├── menu.data.ts          # Seed data
│   │   ├── menu.types.ts         # TypeScript interfaces
│   │   └── menu.module.ts        # Module config
│   │
│   ├── orders/                   # Orders Module (Core)
│   │   ├── dto/
│   │   │   ├── create-order.dto.ts      # Order creation validation
│   │   │   └── update-order.dto.ts      # Order update validation
│   │   ├── entities/
│   │   │   └── order.entity.ts          # Order schema
│   │   ├── repositories/
│   │   │   ├── order.repository.interface.ts  # Repository contract
│   │   │   └── mongo-order.repository.ts      # MongoDB implementation
│   │   ├── use-cases/
│   │   │   ├── create-order.use-case.ts       # Create order logic
│   │   │   ├── get-all-orders.use-case.ts     # Get orders logic
│   │   │   └── update-order-status.use-case.ts # Status update logic
│   │   ├── tests/
│   │   │   ├── idempotency.spec.ts            # Idempotency tests
│   │   │   └── modifier-validation.spec.ts    # Validation tests
│   │   ├── orders.controller.ts   # REST endpoints
│   │   ├── orders.service.ts      # Orchestration layer
│   │   └── orders.module.ts       # Module config
│   │
│   ├── pricing/                  # Pricing Module
│   │   ├── pricing.service.ts    # Tax & fee calculations
│   │   ├── pricing.service.spec.ts  # Pricing tests
│   │   └── pricing.module.ts     # Module config
│   │
│   ├── timeline/                 # Timeline Module
│   │   ├── entities/
│   │   │   └── timeline-event.entity.ts  # Event schema
│   │   ├── timeline.controller.ts # GET /timeline/:orderId
│   │   ├── timeline.service.ts   # Event storage & retrieval
│   │   └── timeline.module.ts    # Module config
│   │
│   ├── app.module.ts             # Root module
│   ├── app.controller.ts         # Health check
│   ├── main.ts                   # Application entry (local dev)
│   ├── lambda.ts                 # Lambda entry (serverless)
│   └── seed.ts                   # Database seeding script
│
├── test/                         # E2E tests (if needed)
├── docker-compose.yml            # MongoDB container
├── serverless.yml                # AWS Lambda config
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
└── nest-cli.json                 # NestJS CLI config
```

### Module Communication

```
┌──────────────┐
│   HTTP API   │
└──────┬───────┘
       │
┌──────▼──────────────────────────────────────────────────┐
│               OrdersController                           │
│  - POST /orders                                         │
│  - GET /orders/:id                                      │
│  - PATCH /orders/:id/status                             │
└──────┬──────────────────────────────────────────────────┘
       │
┌──────▼──────────────────────────────────────────────────┐
│               OrdersService (Orchestrator)               │
│  - Coordinates use cases                                │
│  - Manages transactions                                 │
└─────┬──────────┬──────────┬─────────────────────────────┘
      │          │          │
      │          │          │
┌─────▼────┐ ┌──▼──────┐ ┌─▼─────────────┐
│Create    │ │GetAll   │ │UpdateStatus   │
│OrderUse  │ │OrdersUse│ │UseCase        │
│Case      │ │Case     │ │               │
└─────┬────┘ └──┬──────┘ └─┬─────────────┘
      │         │           │
      └─────────┴───────────┘
                │
      ┌─────────┴──────────┬───────────────┬──────────────┐
      │                    │               │              │
┌─────▼─────────┐  ┌───────▼──────┐  ┌────▼──────┐  ┌───▼──────┐
│IOrderRepo     │  │MenuService   │  │PricingServ│  │EventBus  │
│(Interface)    │  │              │  │ice        │  │Service   │
└─────┬─────────┘  └──────────────┘  └───────────┘  └───┬──────┘
      │                                                  │
┌─────▼─────────┐                                       │
│MongoOrder     │                                       │
│Repository     │                                       │
│(Implementation│                                       │
└─────┬─────────┘                                       │
      │                                                 │
┌─────▼─────────┐                              ┌────────▼────────┐
│MongoDB        │                              │TimelineService  │
└───────────────┘                              │(Event Listener) │
                                               └────────┬────────┘
                                                        │
                                               ┌────────▼────────┐
                                               │MongoDB          │
                                               │(timelineevents) │
                                               └─────────────────┘
```

## 🎭 Frontend Architecture

### React Application Structure

```
ui-restaurant/
├── src/
│   ├── components/
│   │   ├── MenuView.tsx          # Displays menu categories & items
│   │   ├── OrderBuilder.tsx      # Build order with modifiers
│   │   ├── OrderStatus.tsx       # Current order status badge
│   │   └── Timeline.tsx          # Event timeline viewer
│   │
│   ├── assets/                   # Images, icons
│   ├── App.tsx                   # Main app component
│   ├── App.css                   # Global styles
│   ├── main.tsx                  # React entry point
│   └── index.css                 # Tailwind imports
│
├── public/                       # Static assets
├── index.html                    # HTML template
├── vite.config.ts                # Vite configuration
├── tailwind.config.js            # Tailwind configuration
├── tsconfig.json                 # TypeScript config
└── package.json                  # Dependencies
```

### Component Hierarchy

```
App
├── MenuView
│   ├── Category (Main Dishes)
│   │   └── MenuItem
│   │       └── Add to Order Button
│   └── Category (Sides)
│       └── MenuItem
│
├── OrderBuilder
│   ├── OrderItem 1
│   │   ├── ModifierGroup (Protein)
│   │   │   └── ModifierOption (Chicken, Steak)
│   │   └── ModifierGroup (Toppings)
│   │       └── ModifierOption (Lettuce, Tomato)
│   ├── OrderItem 2
│   └── Submit Order Button
│
└── Timeline (after order placed)
    ├── OrderStatus (Badge: Pending/Confirmed/Preparing/Ready)
    └── EventList
        ├── Event: CART_ITEM_ADDED (10:00:00)
        ├── Event: PRICING_CALCULATED (10:00:10)
        ├── Event: ORDER_PLACED (10:00:15)
        └── Event: ORDER_STATUS_CHANGED (10:01:00)
```

### State Management

The app uses **React hooks** for state management:

```typescript
// App.tsx
const [menu, setMenu] = useState([]);           // Menu data
const [cart, setCart] = useState([]);           // Current order items
const [orderId, setOrderId] = useState(null);   // Placed order ID
const [orderStatus, setOrderStatus] = useState(null);  // Order status
const [timeline, setTimeline] = useState([]);   // Event timeline

// API calls
useEffect(() => {
  fetchMenu();  // Load menu on mount
}, []);

useEffect(() => {
  if (orderId) {
    const interval = setInterval(() => {
      pollOrderStatus();   // Poll every 2 seconds
      fetchTimeline();     // Refresh timeline
    }, 2000);
    return () => clearInterval(interval);
  }
}, [orderId]);
```

## 📚 Module Deep Dive

**Purpose**: Manage restaurant menu (categories, items, modifiers)

```typescript
menu/
├── entities/
│   └── menu.entity.ts          # Mongoose schema for categories
├── dto/
│   └── create-menu.dto.ts      # Data Transfer Objects
├── menu.controller.ts          # HTTP endpoints
├── menu.service.ts             # Business logic
└── menu.module.ts              # Module definition
```

**Key Concepts:**

```typescript
// Category contains items
Category {
  id: string
  name: string
  items: MenuItem[]
}

// MenuItem has modifiers
MenuItem {
  id: string
  name: string
  priceCents: number           // ✅ Always integers (cents)
  modifierGroups: ModifierGroup[]
}

// ModifierGroup has constraints
ModifierGroup {
  id: string
  name: string
  required: boolean            // Must select something?
  min: number                  // Minimum selections
  max: number                  // Maximum selections
  options: ModifierOption[]
}
```

**Why this structure?**
- Flexible: Can model any menu
- Validation: min/max enforce business rules
- Pricing: Each modifier has its own price

### Orders Module

**Purpose**: Handle order creation, validation, and lifecycle

```typescript
orders/
├── entities/
│   └── order.entity.ts         # Order schema
├── dto/
│   ├── create-order.dto.ts     # Order creation DTO
│   └── update-order.dto.ts     # Order update DTO
├── orders.controller.ts        # REST endpoints
├── orders.service.ts           # Order business logic
└── orders.module.ts            # Module definition
```

**Order Lifecycle:**

```
1. Client POSTs order
   ↓
2. Validate items against menu
   ↓
3. Calculate pricing (server-side)
   ↓
4. Save to database (status: pending)
   ↓
5. Emit ORDER_PLACED event
   ↓
6. Return 202 Accepted with orderId
   ↓
7. Worker processes asynchronously
   ↓
8. Status updates: pending → confirmed → preparing → ready
```

**Key Code Snippet:**

```typescript
async create(dto: CreateOrderDto, idempotencyKey?: string) {
  // 1. Check idempotency
  if (idempotencyKey && this.idempotencyKeys.has(idempotencyKey)) {
    return { orderId: this.idempotencyKeys.get(idempotencyKey) };
  }

  // 2. Validate & enrich items
  const enrichedItems = await this.validateAndEnrichItems(dto.items);

  // 3. Calculate pricing (server-side, authoritative)
  const subtotal = this.calculateSubtotal(enrichedItems);
  const { taxCents, totalCents } = this.pricingService.calculatePricing(subtotal);

  // 4. Create order
  const order = await this.orderModel.create({
    id: uuidv4(),
    items: enrichedItems,
    status: OrderStatus.PENDING,
    subtotalCents: subtotal,
    taxCents,
    totalCents,
  });

  // 5. Emit events
  this.eventBus.emitEvent(EventType.ORDER_PLACED, ...);

  // 6. Process asynchronously
  Promise.resolve().then(() => this.processOrderAsync(order.id));

  // 7. Return immediately
  return { orderId: order.id };
}
```

**Why async processing?**
- API responds immediately (202 Accepted)
- Don't block client while processing
- Simulates real-world queue/worker pattern

### Pricing Module

**Purpose**: Server-side pricing calculations (authoritative)

```typescript
pricing/
├── pricing.service.ts          # Pricing calculations
├── pricing.service.spec.ts     # Unit tests
└── pricing.module.ts           # Module definition
```

**Pricing Formula:**

```typescript
calculatePricing(subtotalCents: number): PricingResult {
  // 1. Service Fee = 10% of subtotal
  const serviceFeeCents = Math.round(subtotal * 0.10);

  // 2. Tax = 8% of (subtotal + service fee)
  const taxableCents = subtotal + serviceFeeCents;
  const taxCents = Math.round(taxableCents * 0.08);

  // 3. Total = subtotal + service fee + tax
  const totalCents = subtotal + serviceFeeCents + taxCents;

  return { subtotalCents, serviceFeeCents, taxCents, totalCents };
}
```

**Important Rules:**
- ✅ All amounts in **integer cents** (no decimals!)
- ✅ Server calculates (never trust client)
- ✅ Rounding uses `Math.round()` (banker's rounding)
- ✅ Validated in tests

**Example:**
```
Subtotal:     $12.99 (1299 cents)
Service Fee:  10% = $1.30 (130 cents)
Taxable:      $14.29 (1429 cents)
Tax:          8% = $1.14 (114 cents)
Total:        $15.43 (1543 cents)
```

### Timeline Module

**Purpose**: Event sourcing - track all order events

```typescript
timeline/
├── entities/
│   └── timeline-event.entity.ts  # Event schema
├── timeline.controller.ts        # Timeline API
├── timeline.service.ts           # Event storage & retrieval
└── timeline.module.ts            # Module definition
```

**Event Structure:**

```typescript
TimelineEvent {
  eventId: string        // ✅ Unique (deduplication)
  orderId: string        // Which order
  userId: string         // Who triggered it
  type: EventType        // What happened
  source: EventSource    // Where it came from (api/worker/ui)
  timestamp: string      // When it happened
  correlationId: string  // Tie related events together
  payload: object        // Event-specific data
}
```

**Event Types:**

| Event Type | When It Fires | Payload |
|------------|---------------|---------|
| `CART_ITEM_ADDED` | Item added to order | `{ item }` |
| `CART_ITEM_UPDATED` | Item modified | `{ item }` |
| `CART_ITEM_REMOVED` | Item removed | `{ itemId }` |
| `PRICING_CALCULATED` | Pricing computed | `{ subtotal, tax, total }` |
| `ORDER_PLACED` | Order created | `{ order }` |
| `ORDER_STATUS_CHANGED` | Status updated | `{ oldStatus, newStatus }` |
| `VALIDATION_FAILED` | Validation error | `{ errors }` |

**Timeline Service Flow:**

```typescript
// 1. Listen to events
@OnEvent(EventType.ORDER_PLACED)
async handleOrderEvent(event: OrderEvent) {
  // 2. Attempt to save (append-only)
  try {
    await this.timelineEventModel.create(event);
  } catch (error) {
    // 3. Ignore duplicates (idempotent)
    if (error.code === 11000) {  // Duplicate key
      return; // Already saved, skip
    }
    throw error;
  }
}

// 4. Query with pagination
async getOrderTimeline(orderId, page, pageSize) {
  const events = await this.timelineEventModel
    .find({ orderId })
    .sort({ timestamp: 1 })  // ✅ Chronological order
    .skip((page - 1) * pageSize)
    .limit(Math.min(pageSize, 50));  // ✅ Max 50 per page
  
  return { events, total, page, pageSize };
}
```

**Key Features:**
- ✅ **Append-only**: Events never modified/deleted
- ✅ **Immutable**: Stored once, read many times
- ✅ **Deduplicated**: Unique index on `eventId`
- ✅ **Paginated**: Max 50 events per page
- ✅ **Sorted**: Always chronological order

### Events Module

**Purpose**: Event bus for inter-module communication

```typescript
events/
├── event-bus.service.ts        # Event publisher
├── event.types.ts              # Event type definitions
└── events.module.ts            # Module definition
```

**Event Bus Pattern:**

```typescript
// Publisher (OrdersService)
this.eventBus.emitEvent(
  EventType.ORDER_PLACED,
  orderId,
  userId,
  EventSource.API,
  { order },
  correlationId
);

// Subscriber (TimelineService)
@OnEvent(EventType.ORDER_PLACED)
async handleOrderPlaced(event: OrderEvent) {
  // React to event
}
```

**Why Event Bus?**
- Decoupling: Modules don't know about each other
- Extensibility: Easy to add new listeners
- Testability: Can test in isolation
- Real-world ready: Can swap for Redis/RabbitMQ

## 🔄 Data Flow

### Complete Order Flow

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ POST /orders
       ▼
┌─────────────────────────────────────────────────────────┐
│                 OrdersController                         │
│  1. Receives HTTP request                               │
│  2. Validates with ValidationPipe                       │
│  3. Checks Idempotency-Key header                      │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│                  OrdersService                           │
│  4. Check idempotency cache                             │
│  5. Validate items against menu (MenuService)           │
│  6. Calculate pricing (PricingService)                  │
│  7. Create order in database                            │
│  8. Emit ORDER_PLACED event                             │
│  9. Start async worker                                  │
│  10. Return orderId immediately                         │
└──────┬──────────────────────────────────────────────────┘
       │
       ├─────────────────────┬──────────────────────────┐
       │                     │                          │
       ▼                     ▼                          ▼
┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  MongoDB    │    │  EventBus        │    │  Async Worker   │
│             │    │                  │    │                 │
│  Saves      │    │  Publishes       │    │  Updates status │
│  order      │    │  event           │    │  asynchronously │
└─────────────┘    └────────┬─────────┘    └────────┬────────┘
                            │                       │
                            ▼                       │
                   ┌─────────────────┐             │
                   │ TimelineService │◄────────────┘
                   │                 │
                   │ Listens &       │
                   │ saves events    │
                   └─────────────────┘
```

### Event Sourcing Flow

```
1. Order Created
   ↓
   Event: { type: CART_ITEM_ADDED, payload: {item} }
   ↓
   Saved to timeline collection
   
2. Pricing Calculated
   ↓
   Event: { type: PRICING_CALCULATED, payload: {total} }
   ↓
   Saved to timeline collection
   
3. Order Placed
   ↓
   Event: { type: ORDER_PLACED, payload: {order} }
   ↓
   Saved to timeline collection
   
4. Status Changes (Worker)
   ↓
   Event: { type: ORDER_STATUS_CHANGED, payload: {oldStatus, newStatus} }
   ↓
   Saved to timeline collection

Result: Complete audit trail
```

## 💡 Key Concepts

### 1. **Server-Side Pricing (Authoritative)**

**Problem**: Client could send fake totals to pay less

**Solution**: Server always calculates pricing

```typescript
// ❌ NEVER DO THIS
async create(dto: CreateOrderDto) {
  const order = { 
    totalCents: dto.totalCents  // ❌ Trusting client!
  };
}

// ✅ ALWAYS DO THIS
async create(dto: CreateOrderDto) {
  const subtotal = this.calculateSubtotal(items);
  const pricing = this.pricingService.calculatePricing(subtotal);
  const order = {
    totalCents: pricing.totalCents  // ✅ Server calculates!
  };
}
```

### 2. **Integer Cents (No Decimals)**

**Problem**: Floating point arithmetic causes errors

```javascript
0.1 + 0.2 === 0.30000000000000004  // ❌ Precision error
```

**Solution**: Store everything in cents (integers)

```typescript
// ✅ Correct
const price = 1299;  // $12.99 in cents
const tax = Math.round(price * 0.08);  // 104 cents

// ❌ Wrong
const price = 12.99;  // Floating point!
const tax = price * 0.08;  // 1.0392... (rounding issues)
```

**Validation:**

```typescript
validateMonetaryValues(...values: number[]): boolean {
  return values.every(value => 
    Number.isInteger(value) && value >= 0
  );
}
```

### 3. **Idempotency**

**Problem**: Network issues cause duplicate requests

```
Client sends: POST /orders
Network fails before response
Client retries: POST /orders  ← Creates duplicate order! ❌
```

**Solution**: Idempotency-Key header

```typescript
// Client sends:
Idempotency-Key: abc-123-xyz

// Server checks:
if (this.idempotencyKeys.has('abc-123-xyz')) {
  return cachedResponse;  // ✅ Return same result
}

// First time: process & cache
const result = await createOrder();
this.idempotencyKeys.set('abc-123-xyz', result.orderId);
return result;
```

**Benefits:**
- Safe retries
- No duplicate orders
- REST best practice

### 4. **PII Masking**

**Problem**: Logs expose sensitive user data

```typescript
// ❌ Dangerous
logger.error(`Order failed for user: ${user.email}`);
// Logs: "Order failed for user: john@example.com"
```

**Solution**: Mask PII in logs

```typescript
// ✅ Safe
import { safeStringify } from './common/pii-mask.util';

logger.error(`Order failed: ${safeStringify(user)}`);
// Logs: "Order failed: {email: '****e.com'}"
```

**Masked Fields:**
- email → `****e.com`
- phone → `****5678`
- userId → `****-123`

### 5. **Pagination**

**Problem**: Returning 10,000 events crashes client

**Solution**: Paginate with max page size

```typescript
async getOrderTimeline(orderId, page = 1, pageSize = 50) {
  // Enforce maximum
  const validPageSize = Math.min(pageSize, 50);  // ✅ Max 50
  
  const events = await this.model
    .find({ orderId })
    .skip((page - 1) * validPageSize)
    .limit(validPageSize);
    
  return {
    events,
    total,
    page,
    pageSize: validPageSize
  };
}
```

**API Usage:**

```bash
GET /timeline/order-123?page=1&pageSize=20
GET /timeline/order-123?page=2&pageSize=20
GET /timeline/order-123?page=1&pageSize=100  # Capped at 50
```

## 🗄️ Database Schema

### Collections

```
restaurant (database)
├── categories (menu data)
├── orders (customer orders)
└── timelineevents (event sourcing)
```

### Categories Collection (Menu)

```typescript
{
  _id: ObjectId,
  id: "cat-1",  // Business ID
  name: "Main Dishes",
  items: [
    {
      id: "item-1",
      name: "Build Your Own Bowl",
      priceCents: 1299,  // $12.99
      modifierGroups: [
        {
          id: "mg-protein",
          name: "Protein",
          required: true,
          min: 1,
          max: 1,
          options: [
            { id: "opt-chicken", name: "Grilled Chicken", priceCents: 0 },
            { id: "opt-steak", name: "Steak", priceCents: 200 }
          ]
        }
      ]
    }
  ]
}
```

**Indexes:**
- `id` (unique)

### Orders Collection

```typescript
{
  _id: ObjectId,
  id: "order-uuid",  // Business ID
  items: [
    {
      itemId: "item-1",
      name: "Build Your Own Bowl",
      priceCents: 1499,  // Item + modifiers
      modifierGroups: [
        {
          groupId: "mg-protein",
          name: "Protein",
          selectedOptions: [
            { optionId: "opt-steak", name: "Steak", priceCents: 200 }
          ]
        }
      ]
    }
  ],
  status: "ready",  // pending | confirmed | preparing | ready
  subtotalCents: 1499,
  taxCents: 120,
  totalCents: 1619,
  createdAt: ISODate,
  updatedAt: ISODate
}
```

**Indexes:**
- `id` (unique)

### TimelineEvents Collection

```typescript
{
  _id: ObjectId,
  eventId: "event-uuid",  // ✅ Unique (deduplication)
  orderId: "order-uuid",
  userId: "user-uuid",
  type: "ORDER_PLACED",
  source: "api",  // api | worker | ui
  timestamp: "2026-03-08T00:00:00.000Z",
  correlationId: "correlation-uuid",
  payload: {
    order: { ... }
  }
}
```

**Indexes:**
- `eventId` (unique) - Deduplication
- `orderId, timestamp` (compound) - Fast timeline queries
- `timestamp` - Chronological sorting

## 🧪 Testing Strategy

### Test Pyramid

```
     /\
    /  \    E2E Tests (Few)
   /────\
  / Unit \  Integration Tests (Some)
 /  Tests \ 
/──────────\ Unit Tests (Many)
```

### Unit Tests

**Purpose**: Test individual components in isolation

```typescript
// pricing.service.spec.ts
describe('PricingService', () => {
  it('should calculate service fee as 10% of subtotal', () => {
    const result = service.calculatePricing(1000);
    expect(result.serviceFeeCents).toBe(100);  // 10%
  });

  it('should calculate tax as 8% of subtotal + service fee', () => {
    const result = service.calculatePricing(1000);
    // Tax = 8% of (1000 + 100) = 88
    expect(result.taxCents).toBe(88);
  });
});
```

**Mocking Dependencies:**

```typescript
// orders.service.spec.ts
beforeEach(() => {
  mockOrderModel = {
    create: jest.fn(),
    findOne: jest.fn(),
  };

  mockMenuService = {
    getMenu: jest.fn().mockResolvedValue(mockMenu),
  };

  const module = await Test.createTestingModule({
    providers: [
      OrdersService,
      { provide: getModelToken(Order.name), useValue: mockOrderModel },
      { provide: MenuService, useValue: mockMenuService },
    ],
  }).compile();
});
```

### Integration Tests

**Purpose**: Test modules working together

```typescript
// orders.controller.spec.ts
it('should create order and return orderId', async () => {
  const dto = { items: [...] };
  const result = await controller.create(dto);
  
  expect(result).toHaveProperty('orderId');
  expect(mockOrderModel.create).toHaveBeenCalled();
  expect(mockEventBus.emitEvent).toHaveBeenCalledWith(
    EventType.ORDER_PLACED,
    expect.any(String),
    expect.any(String)
  );
});
```

### Test Coverage

Current test suites:

1. **Pricing Service Tests** (`pricing.service.spec.ts`)
   - Service fee calculation
   - Tax calculation
   - Edge cases (zero, negative, decimals)
   - Monetary value validation

2. **Orders Service Tests** (`orders.service.spec.ts`)
   - Idempotency validation
   - Modifier max validation
   - Server-side pricing

3. **Run Tests:**
```bash
npm test                 # All tests
npm test -- pricing     # Specific suite
npm run test:cov        # With coverage
```

## 🚀 Deployment

### Serverless (AWS Lambda)

```yaml
# serverless.yml
service: restaurant-api
provider:
  name: aws
  runtime: nodejs18.x
  
functions:
  api:
    handler: dist/lambda.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
```

**Lambda Handler:**

```typescript
// lambda.ts
export const handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  const server = await bootstrap();  // Cached NestJS app
  return server(event, context);
};
```

**Benefits:**
- Auto-scaling
- Pay per request
- No server management
- Cold start optimized (caching)

## 📝 Summary

### What This Code Does

1. **Manages Restaurant Menu**
   - Categories, items, modifiers
   - Flexible configuration
   - MongoDB storage

2. **Processes Orders**
   - Validates against menu
   - Calculates pricing server-side
   - Async status updates
   - Idempotent

3. **Tracks Everything**
   - Event sourcing
   - Complete audit trail
   - Paginated timeline API

4. **Follows Best Practices**
   - Server-side pricing (security)
   - Integer cents (precision)
   - PII masking (privacy)
   - Idempotency (reliability)
   - Pagination (performance)

### Key Takeaways

✅ **NestJS**: Enterprise-grade framework  
✅ **MongoDB**: Flexible document storage  
✅ **Event Sourcing**: Complete history  
✅ **Domain-Driven**: Clean architecture  
✅ **Test Coverage**: Pricing, idempotency, validation  
✅ **Production Ready**: Serverless deployable  

### Next Steps for Learning

1. Start with `src/main.ts` - Application entry point
2. Read `src/app.module.ts` - Module structure
3. Explore `src/orders/orders.service.ts` - Core business logic
4. Understand `src/timeline/timeline.service.ts` - Event sourcing
5. Study tests in `*.spec.ts` files - Expected behavior

**Happy coding! 🎉**
