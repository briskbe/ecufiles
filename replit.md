# HP Chiptuningfiles - Chiptuning File Service Platform

## Overview

HP Chiptuningfiles is a premium chiptuning file service platform designed for automotive professionals. It's a full-stack web application that allows companies to upload original ECU files, request tuning modifications (Stage 1, Stage 2, original files), and manage credits for services. The platform includes both customer-facing features and an administrative dashboard for managing orders and companies.

The application is built as a monorepo with a React/TypeScript frontend, Express backend, and PostgreSQL database. It uses a session-based authentication system with role-based access control (standard users and administrators).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for the UI layer
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack Query v5** for server state management and data fetching

**UI Component System**
- **shadcn/ui** component library with Radix UI primitives
- **Tailwind CSS v4** for styling with custom theme configuration
- **Custom fonts**: Inter (sans-serif), Rajdhani (display), JetBrains Mono (monospace)
- **New York** style variant for shadcn components
- **LandingButton** component (`client/src/components/ui/landing-button.tsx`) for consistent landing page buttons:
  - `variant="primary"`: Orange-to-yellow gradient background, dark text
  - `variant="secondary"`: Transparent with white border, white text
  - `glow` prop: Adds animated glow effect around primary buttons
  - `size`: default, sm, lg
  - Supports `asChild` for use with Link components

**State Management Strategy**
- Authentication state managed through React Context (`AuthProvider`)
- Server state managed by TanStack Query with disabled automatic refetching
- Form state handled by React Hook Form with Zod validation
- Session-based authentication with credentials included in all requests

**Key Frontend Patterns**
- Protected routes using `RequireAuth` wrapper component with optional admin-only flag
- Centralized API request handling through `apiRequest` utility
- Custom query client configuration with 401 handling options
- Toast notifications for user feedback
- Responsive layouts with mobile-first approach

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript in ESNext module format
- **Session-based authentication** using express-session with PostgreSQL storage (connect-pg-simple)
- **Passport.js** with LocalStrategy for authentication
- Custom middleware for authentication (`isAuthenticated`) and authorization (`isAdmin`)

**Database Layer**
- **Drizzle ORM** for type-safe database operations
- **PostgreSQL** as the primary database (via node-postgres pool)
- Schema-first approach with shared types between client and server
- Migration management through drizzle-kit

**File Storage**
- **Multer** for multipart/form-data file uploads
- Local file system storage in `./uploads` directory for temporary files
- File naming with timestamp + random suffix for uniqueness
- 50MB file size limit

**Invoice PDF Storage (Object Storage)**
- Invoice PDFs are stored in **Replit Object Storage** (not local filesystem)
- This ensures invoices persist across deployments and are never overwritten
- PDFs are generated in-memory using `generateInvoicePdfBuffer()`
- Uploaded to object storage via `objectStorageService.uploadBuffer()`
- Legacy invoices (stored in `/uploads/invoices/`) are automatically migrated on first download
- `uploads/invoices/` is in `.gitignore` to prevent deployment conflicts

**Invoice Reliability System (December 2024)**
- Invoice numbers use PostgreSQL SEQUENCE (`invoice_number_seq`) for atomic, concurrent-safe numbering
- Webhook processing is idempotent: if invoice exists but credits weren't added, retry completes the transaction
- PDF generation is tracked separately with `pdfStatus` field ('pending', 'generated', 'failed')
- Failed PDFs can be retried via admin endpoint without affecting invoice record
- Webhooks return 500 on error to trigger Mollie automatic retry
- Admin tools available:
  - `/api/admin/invoices/backfill` - Detect and regenerate missing invoices
  - `/api/admin/invoices/retry-pdfs` - Retry failed PDF generation

**Security & Session Management (Hardened February 2026)**
- Password hashing with **bcrypt**
- Session storage in PostgreSQL for persistence
- **Helmet** security headers: CSP, HSTS (with preload), X-Frame-Options DENY, X-Content-Type-Options, Referrer-Policy
- X-Powered-By header disabled
- **Rate limiting**: Auth endpoints (15 req/15min), general API (100 req/min) via express-rate-limit
- **File upload validation**: Extension whitelist (no .svg/.html), 50MB size limit
- **Uploads directory**: Requires authentication (no longer publicly accessible)
- **Session fixation prevention**: Session regeneration on login, registration, and migration flows
- **Cryptographic session secret**: Falls back to crypto.randomBytes(64) if SESSION_SECRET env var not set
- **Log sanitization**: Sensitive auth endpoints excluded from response logging, passwords/tokens stripped
- **Production error handling**: Stack traces suppressed in production responses
- CORS configuration for cross-origin requests
- Request logging with duration tracking

**API Design**
- RESTful endpoints organized by feature
- JSON request/response format
- Role-based access control (standard users vs. admin)
- Credit-based transaction system for file orders

### Database Schema

**Core Entities**

1. **Companies** (Users)
   - Authentication: email, hashed password
   - Profile: name, contact person, phone
   - Authorization: isAdmin flag, status field
   - Credits: creditBalance for services
   - Created timestamp

2. **Credit Transactions**
   - Links to company via foreign key
   - Amount (positive for purchases, negative for usage)
   - Type and description fields
   - Balance snapshot after transaction
   - Audit trail with timestamp

3. **File Orders**
   - Links to company via foreign key
   - Vehicle details: make, model, generation, engine, VIN, ECU type
   - Tuning configuration: stage (stage1/stage2/original), options array
   - File paths: originalFileUrl, modifiedFileUrl
   - Tool used for reading
   - Status tracking (pending/processing/completed)
   - Credits consumed
   - Additional comments
   - Timestamps

4. **Pricing Configuration**
   - Service type identification
   - Credit cost per service
   - Metadata storage as JSONB
   - Timestamps for audit

**Relationships**
- One-to-many: Company → Credit Transactions
- One-to-many: Company → File Orders
- Defined using Drizzle relations for type-safe joins

### Build & Deployment

**Development Mode**
- Vite dev server on port 5000 for frontend
- Express server with hot reload via tsx
- Development plugins for enhanced debugging

**Production Build**
- Client: Vite builds to `dist/public`
- Server: esbuild bundles to single `dist/index.cjs` file
- Selective bundling of dependencies (allowlist) to reduce cold start times
- Static file serving from built client directory

**Environment Configuration**
- `DATABASE_URL` required for PostgreSQL connection
- `NODE_ENV` for development/production distinction
- Platform-specific environment variables for deployment domain

## External Dependencies

### Database
- **PostgreSQL** - Primary data store, connection via DATABASE_URL environment variable
- **Drizzle ORM** - Type-safe query builder and migration tool

### Authentication & Security
- **Passport.js** with Local Strategy for username/password auth
- **bcrypt** for password hashing
- **express-session** with PostgreSQL store for session persistence

### File Handling
- **Multer** for file upload processing
- Local filesystem storage (no cloud storage integration currently)

### UI & Styling
- **Radix UI** primitives for accessible components
- **Tailwind CSS** for utility-first styling
- **Lucide React** for icon library
- **Google Fonts** for web typography

### Development Tools
- **TypeScript** for type safety across the stack
- **Vite** for fast development and optimized builds
- **esbuild** for server bundling
- Development plugins for enhanced debugging experience

### Deployment
- Custom meta image plugin for OpenGraph/Twitter cards
- Deployment URL detection for production domains