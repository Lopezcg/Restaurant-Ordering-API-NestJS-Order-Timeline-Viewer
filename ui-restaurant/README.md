# Restaurant UI

A minimal React UI for creating orders and viewing order status with timeline.

## Features

- 📋 **Menu View** - Browse restaurant menu with categories and modifiers
- 🛒 **Order Builder** - Create orders with item customization
- 📊 **Order Status** - Real-time order status tracking
- ⏱️ **Timeline View** - Complete event history with pagination

## Prerequisites

- Node.js 18+
- npm
- Backend API running on port 3000

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

The UI will be available at `http://localhost:5173`

## Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000
```

## Usage

### 1. Start the Backend API

```bash
cd ../restaurant-api
npm run start:dev
```

### 2. Start the UI

```bash
npm run dev
```

### 3. Use the Application

1. **Menu Tab** - Browse available items
2. **New Order Tab** - Create an order
3. **Order Status Tab** - Track your order with timeline

## Components

- **MenuView** - Displays menu
- **OrderBuilder** - Create orders
- **OrderStatus** - Real-time status
- **Timeline** - Event history (paginated)

## Available Scripts

```bash
npm run dev      # Development server
npm run build    # Build for production
npm run preview  # Preview build
npm run lint     # Run ESLint
```

## Tech Stack

- React 19 + TypeScript
- Vite
- CSS3 (no external libraries)

## License

UNLICENSED
