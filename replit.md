# RestoTrack - Restaurant Financial Tracker

## Overview

RestoTrack is a restaurant financial management application that helps track daily sales (cash and online), daily expenses (categorized by type like Chicken, Veg, Grocery, etc.), fixed monthly expenses (rent, salary, etc.), and profit targets. It provides a dashboard with charts and summary cards showing monthly performance, profit/loss analysis, and target tracking. The app is designed with a mobile-first approach and uses a month-based filtering system across all views.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state (fetch, cache, mutations)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming. Custom fonts: 'DM Sans' for body, 'Outfit' for display/headers
- **Charts**: Recharts (pie charts, bar charts on the dashboard)
- **Forms**: React Hook Form with Zod resolvers for validation
- **Icons**: Lucide React
- **Date handling**: date-fns

### Pages
- `/` - Dashboard with summary cards and charts
- `/sales` - Daily sales entry (cash + online per day)
- `/expenses` - Daily expenses with categories
- `/fixed` - Fixed monthly expenses (rent, salary, etc.)
- `/target` - Profit target configuration
- `/profit` - Redirects to Dashboard

### Backend
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript, executed via tsx
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Build**: Custom build script using esbuild for server and Vite for client. Production output goes to `dist/`

### API Routes (defined in `shared/routes.ts`)
- `GET/POST /api/daily-sales` - List and upsert daily sales
- `GET/POST/DELETE /api/fixed-expenses` - CRUD for fixed expenses
- `GET/POST/DELETE /api/daily-expenses` - CRUD for daily expenses  
- `GET/POST /api/profit-target` - Get and upsert profit target

### Shared Code (`shared/` directory)
- `schema.ts` - Drizzle ORM table definitions and Zod insert schemas
- `routes.ts` - API route definitions with Zod validation schemas (used by both client and server)

### Database
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Schema push**: `npm run db:push` (uses drizzle-kit push)
- **Tables**:
  - `daily_sales` - id, date (YYYY-MM-DD, unique), cashSale, onlineSale
  - `fixed_expenses` - id, month (YYYY-MM), type, name, amount
  - `daily_expenses` - id, date (YYYY-MM-DD), category, item, amount
  - `profit_targets` - id, targetProfit, foodCostPercentage, workingDays
- **Storage layer**: `server/storage.ts` implements `IStorage` interface with `DatabaseStorage` class, providing an abstraction over the database

### Development vs Production
- **Dev**: Vite dev server with HMR runs as middleware inside Express (`server/vite.ts`)
- **Prod**: Client is pre-built to `dist/public`, served as static files by Express (`server/static.ts`)
- **Scripts**: `npm run dev` for development, `npm run build` then `npm start` for production

### Key Design Decisions
1. **Shared schema and routes**: Both client and server import from `shared/` to ensure type safety and validation consistency
2. **Month-based filtering**: Most data views filter by YYYY-MM format, using SQL LIKE queries
3. **Upsert pattern for daily sales**: Only one entry per date allowed (unique constraint), updates if exists
4. **No authentication**: Currently no auth system - the app is designed for single-user/restaurant use
5. **Integer amounts**: All monetary values stored as integers (presumably in smallest currency unit or whole numbers)

## External Dependencies

### Required Services
- **PostgreSQL Database**: Required. Connection string must be provided via `DATABASE_URL` environment variable. Used with `connect-pg-simple` for potential session storage and Drizzle ORM for data access.

### Key npm Packages
- `drizzle-orm` + `drizzle-kit` + `drizzle-zod` - Database ORM, migrations, and schema-to-Zod conversion
- `express` v5 - HTTP server
- `@tanstack/react-query` - Client-side data fetching and caching
- `recharts` - Dashboard charts
- `react-hook-form` + `@hookform/resolvers` - Form management
- `zod` - Runtime validation (shared between client and server)
- `date-fns` - Date formatting and manipulation
- `wouter` - Client-side routing
- `pg` - PostgreSQL client driver

### Replit-specific
- `@replit/vite-plugin-runtime-error-modal` - Error overlay in development
- `@replit/vite-plugin-cartographer` and `@replit/vite-plugin-dev-banner` - Dev tools (conditionally loaded)