# KEP Software - PandaMatix

## Overview

PandaMatix is a comprehensive courier, express, and parcel (KEP) management system designed for logistics companies. The application provides end-to-end order management, from order entry and sender/receiver data capture to route optimization, real-time tracking, and proof of delivery. Built as a full-stack TypeScript application, it combines a React-based frontend with an Express backend and PostgreSQL database to handle the complex workflows required in modern logistics operations.

The system emphasizes information density, workflow efficiency, and professional polish suitable for enterprise business operations. It includes specialized modules for pricing calculation, direct delivery management, route optimization, live GPS tracking, and comprehensive customer management.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (2025-01-07)

- **Module Reorganization**: Previous "Pricing" module renamed to "Direktfahrten" (Direct Delivery) to accurately reflect its distance-based pricing functionality
- **New Preisberechnung Module**: Implemented real parcel calculator with multi-row package entries, volumetric weight calculation, and service-specific surcharges
- **Pricing Settings Schema**: Added comprehensive database schema for global and service-specific pricing settings (fuel%, toll%, VAT%, service surcharges) with singleton pattern
- **Backend APIs**: 
  - GET/PATCH endpoints for pricing settings with race-safe singleton implementation
  - POST /api/calculate-parcel-price with Zod validation for package inputs
- **Calculation Engine**: Volumetric weight (factor 150/168), Gurtmaß, service-specific surcharges, fuel/toll/VAT totals
- **Frontend**: Multi-row package table with live metrics display (volumetric weight, chargeable weight, Gurtmaß)

**Known Limitations:**
- Base pricing for PAKET and Stückgut uses placeholder brackets (not driven by pricing_settings)
- No settings modal yet (planned)
- No authentication on pricing settings endpoints (critical security gap)

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching

**UI Component System:**
- Shadcn/ui component library with Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design system follows Material Design principles with custom KEP-specific branding
- Support for light/dark theme modes with localStorage persistence
- Custom color palette optimized for dark mode as the default experience

**State Management:**
- React Context API for order management and global state (OrderContext)
- Local component state with useState for UI interactions
- TanStack Query for remote data fetching and synchronization
- Custom hooks for reusable logic (usePlzSearch, useIsMobile, useToast)

**Form Handling:**
- React Hook Form with Zod validation via @hookform/resolvers
- Autocomplete functionality for postal codes and localities across DE/AT/CH regions
- Real-time search with debouncing (300ms) to minimize API calls

**Key Design Patterns:**
- Component composition with slots and portals for flexible layouts
- Custom hooks for business logic separation
- Provider pattern for shared context (OrderProvider, QueryClientProvider, TooltipProvider)
- Responsive design with mobile-first breakpoints (768px threshold)

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript for type-safe API development
- HTTP server with potential for WebSocket integration (socket.io infrastructure present)
- Middleware stack: compression, helmet (security), morgan (logging), CORS

**Database Layer:**
- Drizzle ORM for type-safe database operations
- PostgreSQL via Neon serverless driver with WebSocket connections
- Schema-first approach with Drizzle Zod for runtime validation
- Connection pooling for efficient database access
- Database migrations managed via Drizzle Kit

**API Design:**
- RESTful endpoints for CRUD operations
- Proxy endpoints for third-party services (OpenPLZ API for postal code lookups)
- Session management with connect-pg-simple for PostgreSQL-backed sessions
- Request/response logging with custom middleware

**Database Schema:**
- Users table with UUID primary keys
- Orders table with comprehensive sender/receiver information fields
- Support for order status workflow (Neu → Bearbeitet → Klärung → Abgeschlossen)
- Separate fields for contact information (mobile, phone, email, fax)
- Service metadata fields for logistics operations
- Tariffs table with pricing models (km-based, weight-based, zone-based, fixed-price)
  - Enforced type validation via Zod enum
  - Required fields validated per tariff type (pricePerKm for km, pricePerKg for weight)
  - JSON fields for zones and surcharges configuration
  - Active/inactive status for tariff management

### External Dependencies

**Third-Party Services:**
- **OpenPLZ API** (https://openplzapi.org): Provides postal code, locality, and street data for Germany, Austria, and Switzerland. Used for autocomplete functionality in sender/receiver address forms. No API key required.
- **OpenRouteService (ORS)**: Planned integration for route optimization and map matching. Requires API key stored in ORS_KEY environment variable. Backend includes proxy endpoints (/api/ors/match) to handle ORS requests.

**Database:**
- **Neon PostgreSQL**: Serverless PostgreSQL database accessed via websockets
- Connection string required in DATABASE_URL environment variable
- Uses connection pooling via @neondatabase/serverless

**Key NPM Packages:**
- **Frontend**: React, React DOM, Wouter, TanStack Query, date-fns, cmdk (command palette)
- **UI Components**: Full Radix UI suite (@radix-ui/*), Lucide React for icons
- **Backend**: Express, Drizzle ORM, ws (WebSocket), connect-pg-simple
- **Build Tools**: Vite, TypeScript, esbuild, PostCSS, Tailwind CSS
- **Development**: Replit-specific plugins for runtime error modal, cartographer, and dev banner

**Environment Variables Required:**
- `DATABASE_URL`: PostgreSQL connection string (required)
- `ORS_KEY`: OpenRouteService API key (optional, for route optimization features)
- `PORT`: Server port (defaults to configured port)
- `NODE_ENV`: Environment mode (development/production)

**Build & Deployment:**
- Development: `npm run dev` runs server with tsx in watch mode
- Production build: `npm run build` compiles Vite frontend and bundles backend with esbuild
- Database migrations: `npm run db:push` applies schema changes via Drizzle Kit
- Output: Frontend builds to `dist/public`, backend bundles to `dist/index.js`