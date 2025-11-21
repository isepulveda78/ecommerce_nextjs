# Elegance Jewelry - E-commerce Platform

## Overview

This is a premium e-commerce platform for a local jewelry shop called "Elegance Jewelry". The application allows customers to browse handcrafted jewelry collections (rings, necklaces, bracelets, earrings), filter by category and metal type, add items to cart, and complete purchases using Stripe payment integration. Authenticated users can view their profile information and order history through a dedicated account page. The design emphasizes luxury aesthetics with generous whitespace, photography-first content, and a mobile-optimized experience inspired by high-end jewelry retailers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for lightweight client-side routing
- Single-page application (SPA) architecture with dynamic route handling

**State Management**
- TanStack Query (React Query) for server state management, caching, and data fetching
- Local React state (useState) for UI state like cart management, drawer visibility
- LocalStorage for cart persistence across browser sessions

**UI Component Library**
- Shadcn UI (New York style variant) with Radix UI primitives for accessible, unstyled components
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theming with light/dark mode support
- Custom typography system using Google Fonts (Cormorant Garamond for headings, Montserrat for body text)

**Form Handling**
- React Hook Form for performant form state management
- Zod for runtime schema validation
- Hookform Resolvers to integrate Zod schemas with React Hook Form

### Backend Architecture

**Server Framework**
- Express.js running on Node.js
- ESM (ES Modules) throughout the codebase
- TypeScript for type safety across client and server

**API Design**
- RESTful API endpoints under `/api` namespace
- JSON request/response format
- Error handling with appropriate HTTP status codes
- Request logging middleware for API calls

**Storage Layer**
- In-memory storage implementation (MemStorage) for development
- Abstract IStorage interface allowing easy swap to database-backed storage
- Pre-populated sample product data for immediate functionality
- Database schema defined using Drizzle ORM for PostgreSQL (configured but not yet actively used)

**Database Schema (Drizzle ORM)**
- Users table: id, email, firstName, lastName, profileImageUrl, timestamps (managed by Replit Auth)
- Categories table: id, name, slug (URL-friendly identifier), description (optional), createdAt
- Products table: id, name, description, price, category (references category slug), metal, imageUrl, stock
- Orders table: userId (nullable for guest checkout), customer info, shipping address, total, status, Stripe payment intent ID, timestamps
- Order Items table: linking orders to products with quantities
- UUID primary keys with auto-generation
- Decimal precision for monetary values

### Payment Processing

**Stripe Integration**
- Stripe API (version 2025-10-29.clover) for payment processing
- Payment Intent creation on server-side
- React Stripe.js and Stripe Elements for secure client-side payment form
- Environment variable configuration for public/secret keys
- Webhook-ready architecture for payment confirmation (stripe_payment_intent_id stored in orders)
- Orders automatically linked to authenticated users via userId field

### Design System

**Color Palette**
- Custom HSL-based color system with semantic tokens
- Primary color: Rose/pink accent (338 75% 45%)
- Neutral grays for backgrounds and borders
- Support for light/dark themes via CSS variables

**Typography**
- Serif font (Cormorant Garamond) for luxury headings
- Sans-serif font (Montserrat) for clean body text
- Responsive font sizing (3xl to 5xl for H1, scaling down to base for body)

**Spacing & Layout**
- Tailwind spacing scale (4, 6, 8, 12, 16, 24 units)
- Max container width: 7xl with horizontal padding
- Responsive grid systems: 2-column mobile, 3-4 column desktop
- Custom elevation system with hover and active states

### Development Environment

**Replit-Specific Integrations**
- Runtime error overlay plugin for development
- Cartographer plugin for code navigation
- Dev banner for Replit environment awareness
- Conditional plugin loading based on NODE_ENV and REPL_ID

**Build & Development Scripts**
- `dev`: Development server with tsx for TypeScript execution
- `build`: Production build with Vite (client) and esbuild (server)
- `start`: Production server execution
- `check`: TypeScript type checking
- `db:push`: Drizzle Kit schema push to database

### Key Features

**Product Catalog**
- Server-side filtering with category, metal type, search query, and price range support
- Dynamic category loading from database (categories managed through admin panel)
- Metal type filtering (gold, silver, rose-gold, white-gold, platinum)
- Full-text search across product names and descriptions
- Server-side pagination with configurable page size (default 12 items per page)
- Pagination controls with page numbers and prev/next buttons
- Product detail pages with full descriptions
- Stock level indicators (low stock warnings, sold out badges)
- Filter combinations: Multiple filters can be applied simultaneously
- Real-time product count updates based on active filters

**Shopping Cart**
- Side drawer implementation with Sheet component
- Real-time quantity updates
- Item removal functionality
- Subtotal calculation
- LocalStorage persistence

**Checkout Flow**
- Multi-step form with customer information and shipping address
- Stripe Payment Element integration
- Order confirmation page with order details
- Email validation and required field validation using Zod schemas

**Customer Account**
- Dedicated account page at `/account` route for authenticated users
- Profile information display (email, name)
- Order history with detailed order information
- Orders sorted by creation date (newest first)
- Each order shows: order ID, status badge, total amount, customer details, shipping address
- Loading skeleton states while auth and orders are being fetched
- Authentication guard redirects unauthenticated users to login
- Account link appears in navigation when user is authenticated

**Contact Page**
- Dedicated contact page at `/contact` route accessible from main navigation
- Contact form with validation for name, email, subject, and message fields
- Form validation using Zod schema with minimum character requirements
- Success toast notification upon form submission
- Automatic form reset after successful submission
- Contact information section displaying email, phone, and physical address
- Store hours display with weekly schedule
- "Why Choose Us" section highlighting expert craftsmanship, warranty, and service
- Responsive two-column layout (form and info side-by-side on desktop)
- Purple-themed icons and accents matching overall site design
- Luxury aesthetic with serif typography and generous whitespace

**About Page**
- Dedicated about page at `/about` route accessible from main navigation
- Dynamic content pulled from database with fallback to default content
- Hero section with customizable title and subtitle
- Brand story section with rich text content
- Core values showcase: Craftsmanship, Quality, Authenticity, Service
- Craftsmanship section with customizable rich text content
- Commitment section featuring lifetime warranty, free resizing, and expert consultation
- Ethical sourcing section with customizable rich text content
- Multiple content sections with alternating layouts for visual interest
- Purple-themed icon badges matching overall site design
- Luxury aesthetic with serif typography, generous whitespace, and photography placeholders
- Responsive grid layouts adapting to mobile and desktop viewports
- Content editable through admin panel About Page tab

**Admin Panel**
- Protected admin panel at `/admin` route (requires authentication)
- Tabbed interface with Products, Categories, Settings, and About Page sections
- Product Management: Create, edit, delete products with full CRUD operations
- Product Filtering: Real-time search, category filter, and metal type filter for easier product management
- Filter controls: Search bar with clear button, category dropdown, metal type dropdown
- Clear Filters button: Appears when any filter is active, resets all filters at once
- Product count display: Shows total filtered products in real-time
- Product Pagination: 12 products per page with Previous/Next and page number buttons
- Pagination features: Auto-reset when filters change, auto-clamp to valid page range
- Empty state handling: Displays helpful message when no products match filters
- Category Management: Create, edit, delete product categories
- Category slug auto-generation: Automatically creates URL-friendly slugs from category names
- Smart slug handling: Preserves existing slugs when editing, auto-generates for new categories
- Dynamic category dropdown: Product form dynamically populates categories from database
- Categories stored by slug, displayed by name throughout the application
- Site Settings Management: Configure site-wide settings
  - Hero Image: Upload and manage the homepage hero/banner image
  - Logo: Upload and manage the site logo displayed in the header navigation
  - Image persistence: Both hero and logo images are preserved across saves, preventing accidental deletion
  - ImgBB integration: Same image hosting as product uploads (10MB max, JPEG/PNG/GIF/WebP)
  - Validation: Empty or whitespace-only inputs are ignored to preserve existing settings
  - Fallback handling: Hero component falls back to default image, Header falls back to "Elegance" text if no logo set
  - Preview functionality: Live previews for both hero image and logo before saving
- About Page Management: Customize About page content
  - Hero section: Edit title and subtitle text (max 200 chars for title, 500 chars for subtitle)
  - Brand Story: Rich text editor for story content with formatting options (max 10,000 chars)
  - Craftsmanship: Rich text editor for craftsmanship description (max 10,000 chars)
  - Ethical Sourcing: Rich text editor for ethical sourcing content (max 10,000 chars)
  - ReactQuill integration: WYSIWYG editor with toolbar for headers, bold, italic, underline, lists, and links
  - **Security**: Server-side HTML sanitization with DOMPurify
    - Allowed tags: p, br, strong, em, u, h1, h2, h3, ol, ul, li, a
    - Allowed attributes: href, target, rel
    - Automatic injection of rel="noopener noreferrer" on links with target="_blank" to prevent reverse tabnabbing
    - Strict whitelist prevents XSS attacks while preserving rich text formatting
  - Content stored in site_settings table for easy management
  - All content fields are optional with fallback to default content
  - Loading states and error handling with graceful degradation
- Image Upload: ImgBB integration for hosting product, hero, and logo images
  - Upload button in product form (create/edit) and settings tab
  - Client-side validation: File type (image/* only) and size (10MB max)
  - Server-side validation: Mimetype check and 10MB file size limit via multer
  - Progress indicator during upload with loading state
  - Toast notifications for upload success/errors with descriptive messages
  - Automatic URL population in image field upon successful upload
  - Fallback to manual URL entry for flexibility

## External Dependencies

### Third-Party Services

**Stripe**
- Payment processing platform
- Requires `STRIPE_SECRET_KEY` environment variable for server
- Requires `VITE_STRIPE_PUBLIC_KEY` environment variable for client
- Used for creating payment intents and processing credit card payments

**ImgBB**
- Image hosting service for product images
- Requires `IMGBB_API_KEY` secret for server-side uploads
- Accepts images via base64 encoding
- Returns hosted image URLs for storage in product database
- 10MB file size limit enforced on upload endpoint
- Supports JPEG, PNG, GIF, and WebP formats

**Database**
- PostgreSQL (via Neon serverless driver)
- Requires `DATABASE_URL` environment variable
- Configured via Drizzle ORM but currently using in-memory storage
- Connection pooling via `@neondatabase/serverless`

### Major NPM Packages

**UI & Styling**
- `@radix-ui/*`: Accessible UI primitives (20+ components)
- `tailwindcss`: Utility-first CSS framework
- `class-variance-authority`: Variant-based component styling
- `clsx` & `tailwind-merge`: Conditional className utilities

**Data & Forms**
- `@tanstack/react-query`: Server state management
- `react-hook-form`: Form state and validation
- `@hookform/resolvers`: Form validation adapter
- `zod`: Schema validation

**Payment**
- `@stripe/stripe-js`: Stripe client library
- `@stripe/react-stripe-js`: React components for Stripe Elements

**Backend**
- `express`: Web server framework
- `drizzle-orm`: TypeScript ORM
- `drizzle-kit`: Database migrations and schema management
- `connect-pg-simple`: PostgreSQL session store (configured but not actively used)

**Security**
- `isomorphic-dompurify`: HTML sanitization library for preventing XSS attacks
- `jsdom`: DOM implementation for server-side DOMPurify usage

**Development**
- `vite`: Build tool and dev server
- `tsx`: TypeScript execution for Node.js
- `esbuild`: JavaScript bundler for server code
- `@vitejs/plugin-react`: React plugin for Vite

### Asset Management
- Images stored in `attached_assets/generated_images/` directory
- Hero banner and product images referenced via import aliases
- Vite asset resolution configured with `@assets` alias