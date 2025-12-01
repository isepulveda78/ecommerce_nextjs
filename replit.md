# Elegance Jewelry - E-commerce Platform

## Overview

Elegance Jewelry is a premium e-commerce platform for handcrafted jewelry. It enables customers to browse, filter, add items to a cart, and purchase jewelry using Square Pay. Authenticated users can manage their profiles and view order history. The platform emphasizes a luxurious, mobile-optimized design with a focus on high-quality product photography. The project aims to provide a sophisticated online shopping experience for unique jewelry pieces.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework:** React with TypeScript, Vite for build/dev, Wouter for routing.
- **State Management:** TanStack Query for server state, local React state for UI, LocalStorage for cart persistence.
- **UI:** Shadcn UI (New York style), Radix UI, Tailwind CSS for styling, custom typography (Cormorant Garamond, Montserrat), CSS variables for theming with light/dark mode.
- **Forms:** React Hook Form for state, Zod for validation, Hookform Resolvers for integration.

### Backend
- **Framework:** Express.js with Node.js and TypeScript, using ESM.
- **API:** RESTful JSON API with error handling and request logging.
- **Authentication:** Custom email/password authentication using Passport.js with local strategy, bcrypt for password hashing (10 salt rounds), PostgreSQL session store, dedicated API validation schemas (signupSchema, loginSchema).
- **Storage:** In-memory storage for development, abstract `IStorage` interface, Drizzle ORM for PostgreSQL (configured).
- **Database Schema:** Users, Categories, Products, Orders, and Order Items tables with UUIDs and precise decimal types for currency.

### Payment Processing
- **Square Pay Integration:** Server-side payment processing with Square SDK, Square Web Payments SDK for secure client-side card entry, server-side price calculation for security (prevents price tampering), automatic location ID fetching, sandbox/production environment support.

### Design System
- **Color Palette:** HSL-based with a rose/pink primary accent, neutral grays, light/dark theme support.
- **Typography:** Serif (Cormorant Garamond) for headings, sans-serif (Montserrat) for body, responsive sizing.
- **Layout:** Tailwind spacing, max 7xl container width, responsive grid systems, custom elevation.

### Development Environment
- **Replit Integrations:** Runtime error overlay, Cartographer, dev banner, conditional plugin loading.
- **Scripts:** `dev`, `build`, `start`, `check`, `db:push`.

### Key Features
- **Product Catalog:** Server-side filtering (category, color, search, price), dynamic category loading, pagination, product detail pages, stock indicators. Colors include: blue, green, red, purple, amber, clear, multi, pink, teal.
- **Shopping Cart:** Side drawer, real-time quantity updates, item removal, subtotal calculation, LocalStorage persistence.
- **Checkout Flow:** Multi-step form, Square Web Payments card entry, order confirmation, Zod validation.
- **Authentication System:** Custom email/password authentication with minimalist login/signup pages (no logos), password requirements (min 8 characters), optional name fields, session persistence using PostgreSQL, bcrypt password hashing, Zod validation.
- **Customer Account:** Dedicated page (`/account`) for authenticated users to view profile and order history, with authentication guard.
- **Contact Page:** Form with validation, API submission to save messages, contact information, store hours, "Why Choose Us" section.
- **Contact Message Management:** Admin panel Messages tab showing all contact submissions with unread badge count, mark-as-read on open, reply via email button, delete functionality. Messages stored in contact_messages table with name, email, subject, message, isRead status, and createdAt timestamp.
- **About Page:** Dynamic content (hero, brand story, values, craftsmanship, ethical sourcing), rich text editing, image uploads, server-side HTML sanitization (DOMPurify).
- **Admin Panel:** Protected interface (`/admin`) for full CRUD on Products and Categories. Includes product filtering/pagination, category slug generation, and comprehensive site settings management (hero image, logo, about page content) with ImgBB integration for image uploads and rich text editing with security features.
- **Custom Order System:** Customer-facing request form (`/custom-order`) for describing custom jewelry pieces with reference image uploads, design preferences (metal, gemstone, budget, timeline), and rich text description. Admin panel includes Custom Orders tab for viewing/filtering requests by status and updating order status with admin notes. Status workflow: pending → reviewing → quoted → accepted → in_progress → completed/declined.

## External Dependencies

### Third-Party Services
- **Square Pay:** Payment processing (`SQUARE_ACCESS_TOKEN`, `SQUARE_APPLICATION_ID`, `SQUARE_LOCATION_ID`). Sandbox credentials for testing, production for live payments.
- **ImgBB:** Image hosting for product, hero, and logo images (`IMGBB_API_KEY`), 10MB limit, supports common image formats.
- **PostgreSQL (via Neon):** Database (`DATABASE_URL`), configured with Drizzle ORM.

### Major NPM Packages
- **UI & Styling:** `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`.
- **Data & Forms:** `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`.
- **Payment:** `square` (Square Node.js SDK).
- **Backend:** `express`, `drizzle-orm`, `drizzle-kit`.
- **Security:** `isomorphic-dompurify`, `jsdom`.
- **Development:** `vite`, `tsx`, `esbuild`, `@vitejs/plugin-react`.