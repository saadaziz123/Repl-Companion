# Sweet Delights - Cake Ordering Platform

## Overview
A comprehensive fullstack cake ordering platform built with React, Express, and TypeScript. Features two main interfaces:
1. **Customer Website** - Browse cakes, request custom designs, place orders
2. **Admin Panel** - Manage inventory, orders, and system settings

## Recent Changes
- December 18, 2025: Initial implementation complete
  - Full schema with users, categories, cakes, flavours, designs, payment methods, orders
  - Customer pages: Home, Cakes, CakeDetail, CustomCake, Checkout, Orders, OrderDetail, Login, Register
  - Admin pages: Dashboard, Categories, Cakes, Flavours, Designs, PaymentMethods, Orders, Settings
  - JWT authentication with bcryptjs password hashing
  - In-memory storage with sample seed data

## Project Architecture

### Frontend (client/src)
- **pages/** - All page components organized by feature
  - Customer pages in root
  - Admin pages in admin/ subdirectory
- **components/** - Reusable UI components
  - ui/ - shadcn/ui components
  - customer-layout.tsx - Customer site layout wrapper
  - admin-layout.tsx - Admin panel layout with sidebar
  - theme-toggle.tsx - Dark/light mode switcher
- **lib/** - Utilities and context providers
  - auth.tsx - Authentication context with JWT
  - queryClient.ts - TanStack Query setup with auth headers
  - theme.tsx - Theme context provider

### Backend (server)
- **routes.ts** - All API endpoints with auth middleware
- **storage.ts** - In-memory storage interface with CRUD operations
- **index.ts** - Express server setup

### Shared (shared)
- **schema.ts** - Data models with Zod validation

## Tech Stack
- **Frontend**: React, TanStack Query, wouter, shadcn/ui, Tailwind CSS
- **Backend**: Express.js, JWT authentication
- **Validation**: Zod, drizzle-zod
- **Styling**: Tailwind CSS with pink/magenta primary color theme

## Key Features
- JWT-based authentication
- Admin CRUD for all entities
- Order management with status tracking
- Custom cake request with image upload support
- Multiple payment methods (JazzCash, EasyPaisa, Bank Transfer, COD)
- Dark mode support
- Mobile-responsive design

## Default Credentials
- **Admin**: username: `admin`, password: `admin123`

## Running the App
The application runs on port 5000 with `npm run dev`.
