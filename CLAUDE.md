# CLAUDE.md - AI Assistant Guide for SRM/SCRM Application

> **Purpose**: This document provides comprehensive guidance for AI assistants working with this codebase. It explains the architecture, conventions, workflows, and best practices to ensure consistent and high-quality contributions.

**Last Updated**: 2026-01-24
**Application**: Supplier Relationship Management (SRM) / Supply Chain Risk Management (SCRM)
**Language**: Japanese (UI/Comments), English (Code)
**Target Industry**: Japanese Manufacturing Procurement

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture Overview](#architecture-overview)
4. [Directory Structure](#directory-structure)
5. [Database Schema](#database-schema)
6. [API Patterns](#api-patterns)
7. [Authentication & Authorization](#authentication--authorization)
8. [Frontend Patterns](#frontend-patterns)
9. [Development Workflows](#development-workflows)
10. [Coding Conventions](#coding-conventions)
11. [Common Tasks Guide](#common-tasks-guide)
12. [Important Files Reference](#important-files-reference)
13. [Testing Strategy](#testing-strategy)
14. [Things to Avoid](#things-to-avoid)
15. [Troubleshooting](#troubleshooting)

---

## Project Overview

### What This Application Does

This is an enterprise-grade **SRM/SCRM system** designed for Japanese manufacturing procurement departments. It manages:

- **Supplier Relationships**: Complete supplier lifecycle management with performance tracking
- **Risk Management**: Multi-dimensional risk assessment and monitoring
- **Procurement Operations**: RFQ (Request for Quote) and Purchase Order management
- **Quality & Delivery Tracking**: Inspection records and on-time delivery monitoring
- **Compliance & Certifications**: ISO certifications and document management
- **KPI Dashboards**: Real-time analytics and performance metrics

### Key Business Workflows

1. **Supplier Onboarding**: Create supplier → Add contacts → Track certifications → Monitor performance
2. **Risk Assessment**: Evaluate 5 risk dimensions → Calculate overall risk level → Set review dates
3. **Procurement Cycle**: Create RFQ → Collect supplier quotes → Create PO → Track delivery → Quality inspection
4. **Performance Tracking**: Record quality/delivery/price scores → Calculate trends → Update ratings

### Domain Context

- **Japanese Business Culture**: Formal processes, detailed record-keeping, relationship emphasis
- **Manufacturing Focus**: Part numbers, specifications, quality metrics, delivery precision
- **Risk Awareness**: Financial stability, operational continuity, geographical risks, compliance
- **Currency**: Primary is JPY (Japanese Yen)

---

## Technology Stack

### Backend Stack

```
Runtime:        Node.js 18.x
Language:       TypeScript 5.3 (strict mode)
Framework:      Express.js 4.18
Database:       PostgreSQL 15.x
ORM:            Prisma 5.7
Authentication: JWT (jsonwebtoken 9.0)
Password:       bcryptjs 2.4
Validation:     express-validator 7.0
```

### Frontend Stack

```
Runtime:        Browser
Language:       TypeScript 5.3
Framework:      React 18.2
Build Tool:     Vite 5.0
UI Library:     Material-UI (MUI) 5.15
State:          React Query 5.17 + Context API
Routing:        React Router 6.21
Forms:          React Hook Form 7.49
Charts:         Recharts 2.10
HTTP:           Axios 1.6
Dates:          date-fns 3.0
```

### Infrastructure

```
Container:      Docker (multi-stage builds)
Database:       PostgreSQL 15-alpine
Web Server:     Nginx (frontend production)
Development:    Docker Compose
```

---

## Architecture Overview

### System Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Browser   │────▶│   Nginx     │────▶│    React     │
│  (Client)   │◀────│  (Port 80)  │◀────│   (Vite)     │
└─────────────┘     └─────────────┘     └──────────────┘
                            │
                            │ /api/* (proxy)
                            ▼
                    ┌──────────────┐
                    │   Express    │
                    │  (Port 3001) │
                    │  + JWT Auth  │
                    └──────┬───────┘
                           │
                           │ Prisma ORM
                           ▼
                    ┌──────────────┐
                    │  PostgreSQL  │
                    │  (Port 5432) │
                    └──────────────┘
```

### Backend Architecture (MVC Pattern)

```
Request Flow:
HTTP Request → Middleware (CORS, JSON Parser)
             → Auth Middleware (JWT Validation)
             → Route Handler (Express Router)
             → Controller (Business Logic)
             → Prisma Client (Database Access)
             → Database (PostgreSQL)
             → Response (JSON)
```

**Layer Responsibilities**:
- **Routes** (`src/routes/`): Define endpoints and HTTP methods, attach middleware
- **Controllers** (`src/controllers/`): Handle request/response, orchestrate business logic
- **Middleware** (`src/middleware/`): Cross-cutting concerns (auth, error handling)
- **Config** (`src/config/`): Shared configuration (database client, env vars)
- **Types** (`src/types/`): TypeScript interfaces and type definitions

### Frontend Architecture (Component-Based)

```
Component Hierarchy:
App (Router Setup)
 └─ Layout (AppBar + Drawer + Navigation)
     └─ Page Components (Dashboard, Suppliers, etc.)
         └─ UI Components (DataGrid, Cards, Forms)
             └─ MUI Components (Button, TextField, etc.)
```

**Data Flow**:
- **API Services** (`services/`): Axios calls, error handling, token management
- **React Query**: Server state caching, automatic refetching, loading states
- **Context API**: User authentication state
- **Local State**: Component-specific UI state (forms, modals, filters)

---

## Directory Structure

### Backend Structure

```
backend/
├── src/
│   ├── index.ts                    # Express app entry point, server setup
│   ├── config/
│   │   └── database.ts             # Prisma client singleton
│   ├── middleware/
│   │   ├── auth.ts                 # JWT authentication & RBAC
│   │   └── errorHandler.ts         # Global error handling
│   ├── controllers/                # Request handlers (one per domain)
│   │   ├── auth.controller.ts      # register, login
│   │   ├── supplier.controller.ts  # CRUD + performance
│   │   ├── risk.controller.ts      # Risk assessments + dashboard
│   │   ├── rfq.controller.ts       # Quote requests + responses
│   │   ├── purchaseOrder.controller.ts # PO + delivery management
│   │   └── dashboard.controller.ts # KPIs and summary stats
│   ├── routes/                     # API endpoint definitions
│   │   ├── auth.routes.ts          # POST /register, /login
│   │   ├── supplier.routes.ts      # GET/POST/PUT/DELETE /suppliers
│   │   ├── risk.routes.ts          # /risks, /risks/dashboard
│   │   ├── rfq.routes.ts           # /rfqs, /rfqs/:id/status
│   │   ├── purchaseOrder.routes.ts # /purchase-orders, /deliveries
│   │   └── dashboard.routes.ts     # /summary, /kpis
│   └── types/
│       └── index.ts                # AuthRequest interface, etc.
├── prisma/
│   └── schema.prisma               # Database schema (10 models)
├── scripts/
│   └── createDemoUser.js           # Demo data script
├── Dockerfile                      # Multi-stage: builder + production
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript config (strict mode)
└── .env.example                    # Environment variable template
```

### Frontend Structure

```
frontend/
├── src/
│   ├── main.tsx                    # React entry point, providers setup
│   ├── App.tsx                     # Route definitions
│   ├── theme.ts                    # MUI theme + Japanese locale
│   ├── components/
│   │   └── Layout.tsx              # AppBar, Drawer, Navigation menu
│   ├── pages/                      # Route-level components
│   │   ├── Login.tsx               # Email/password form
│   │   ├── Dashboard.tsx           # Stats cards, charts, tables
│   │   ├── Suppliers.tsx           # DataGrid with filters/pagination
│   │   ├── SupplierDetail.tsx      # Detail view with ratings
│   │   ├── RiskManagement.tsx      # (Placeholder - in development)
│   │   ├── RFQList.tsx             # (Placeholder - in development)
│   │   └── PurchaseOrders.tsx      # (Placeholder - in development)
│   ├── services/                   # API client layer
│   │   ├── api.ts                  # Axios instance + interceptors
│   │   ├── auth.service.ts         # login, logout, getCurrentUser
│   │   └── supplier.service.ts     # Supplier CRUD operations
│   └── types/
│       └── index.ts                # Interfaces for all entities
├── Dockerfile                      # Multi-stage: Node build + Nginx
├── nginx.conf                      # SPA routing, gzip, caching
├── vite.config.ts                  # Dev server + API proxy
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript config for React
└── .env.example                    # VITE_API_URL template
```

### Documentation Structure

```
docs/
├── API.md                          # API endpoint documentation (Japanese)
└── SETUP.md                        # Development setup guide (Japanese)
```

---

## Database Schema

### Core Models (10 Total)

#### 1. User
**Purpose**: System users with role-based access
**Key Fields**: email (unique), password (bcrypt hashed), name, role (ADMIN/MANAGER/USER)
**Relations**: Creates suppliers, risk assessments, POs, RFQs

#### 2. Supplier
**Purpose**: Supplier master data
**Key Fields**:
- `code` (unique identifier, e.g., "SUP-001")
- `name`, `nameKana` (Japanese reading)
- `category` (RAW_MATERIAL, PARTS, EQUIPMENT, etc.)
- `status` (ACTIVE, INACTIVE, SUSPENDED, EVALUATION, TERMINATED)
- `rating`, `qualityRating`, `deliveryRating`, `priceRating` (DECIMAL 3,2: 0-5.00 scale)
- `capital`, `employees`, `annualRevenue` (financial metrics)

**Relations**: contacts, certifications, risk assessments, contracts, purchase orders, RFQ responses, performance records

#### 3. Contact
**Purpose**: Supplier contact persons
**Key Fields**: name, department, position, email, phone, mobile, isPrimary
**Cascade**: Delete when supplier is deleted

#### 4. Certification
**Purpose**: ISO certifications, quality standards
**Key Fields**: type (e.g., "ISO9001"), certNumber, issueDate, expiryDate, status (VALID/EXPIRED/SUSPENDED)
**Important**: Used for compliance tracking and certification expiry alerts

#### 5. RiskAssessment
**Purpose**: Multi-dimensional supplier risk evaluation
**Risk Dimensions** (1-5 scale, 5 = lowest risk):
- `financialRisk`: Financial stability
- `operationalRisk`: Production/delivery capability
- `complianceRisk`: Legal/regulatory compliance
- `geographicalRisk`: Location-based risks (natural disasters, political)
- `cyberSecurityRisk`: Data security and cyber threats

**Calculated Field**: `overallRiskLevel` (LOW/MEDIUM/HIGH/CRITICAL)
**Workflow**: Requires periodic reviews (tracked via `nextReviewDate`)

#### 6. Contract
**Purpose**: Legal agreements with suppliers
**Key Fields**: contractNumber (unique), title, type, status, startDate, endDate, totalAmount
**Types**: MASTER_AGREEMENT, PURCHASE_AGREEMENT, NDA, QUALITY_AGREEMENT, OTHER
**Auto-Renewal**: `autoRenew` flag, `renewalNotice` (days before expiry)

#### 7. RFQ (Request for Quote)
**Purpose**: Quote request workflow
**Key Fields**: rfqNumber (auto-generated), title, responseDeadline, status
**Status Flow**: DRAFT → SENT → IN_PROGRESS → COMPLETED/CANCELLED
**Relations**: Has multiple RFQItems, receives multiple RFQResponses from suppliers

#### 8. RFQItem
**Purpose**: Line items in quote request
**Key Fields**: itemNumber, partNumber, description, quantity, unit, requiredDate, specifications
**Unique Constraint**: (rfqId, itemNumber) - prevents duplicate line numbers

#### 9. RFQResponse
**Purpose**: Supplier's quote submission
**Key Fields**: supplier reference, responseDate, totalAmount, status, documentUrl
**Status Flow**: SUBMITTED → UNDER_REVIEW → ACCEPTED/REJECTED
**Relations**: Has multiple RFQResponseItems with pricing

#### 10. PurchaseOrder
**Purpose**: Formal purchase order to supplier
**Key Fields**: poNumber (auto-generated), orderDate, requiredDate, totalAmount, status
**Status Flow**: DRAFT → SUBMITTED → CONFIRMED → IN_PRODUCTION → SHIPPED → DELIVERED → COMPLETED/CANCELLED
**Relations**: Has multiple PurchaseOrderItems and Delivery records

#### 11. Delivery
**Purpose**: Delivery tracking and quality inspection
**Key Fields**:
- `scheduledDate`, `actualDate` (for on-time tracking)
- `quantity`, `receivedQuantity` (for shortage tracking)
- `qualityStatus` (PENDING/PASSED/FAILED/CONDITIONAL)
- `status` (SCHEDULED, SHIPPED, IN_TRANSIT, DELIVERED, DELAYED, CANCELLED)

#### 12. PerformanceRecord
**Purpose**: Historical supplier performance scores
**Key Fields**: recordDate, qualityScore, deliveryScore, priceScore, responseScore (all 0-5.00)
**Metrics**: defectRate (%), onTimeDeliveryRate (%)
**Usage**: Trend analysis, average calculations for supplier ratings

### Database Conventions

- **Primary Keys**: All use UUID (not auto-increment integers)
- **Timestamps**: All models have `createdAt` and `updatedAt`
- **Cascade Deletes**: Child records (contacts, certifications) cascade when parent is deleted
- **Unique Constraints**: Business identifiers (code, number) are unique
- **Decimal Precision**:
  - Money fields: `DECIMAL(15, 2)` (e.g., totalAmount)
  - Ratings/Scores: `DECIMAL(3, 2)` (0-5.00 scale)
  - Percentages: `DECIMAL(5, 2)` (0-100.00 scale)

---

## API Patterns

### Standard Response Format

**Success Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message",
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "totalItems": 47
  }
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "エラーメッセージ (Japanese)"
}
```

### HTTP Status Codes

- **200**: Success (GET, PUT)
- **201**: Created (POST)
- **400**: Bad Request (validation errors, malformed data)
- **401**: Unauthorized (missing/invalid JWT token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource doesn't exist)
- **500**: Internal Server Error (unexpected errors)

### Pagination Pattern

**Query Parameters**:
- `page` (number, default: 1): Page number
- `limit` (number, default: 10): Items per page

**Implementation**:
```typescript
const page = parseInt(req.query.page as string) || 1;
const limit = parseInt(req.query.limit as string) || 10;
const skip = (page - 1) * limit;

const [items, totalItems] = await Promise.all([
  prisma.model.findMany({ skip, take: limit }),
  prisma.model.count()
]);

const totalPages = Math.ceil(totalItems / limit);
```

### Filtering Pattern

**Dynamic Where Clause**:
```typescript
const where: any = {};

if (category) where.category = category;
if (status) where.status = status;
if (search) {
  where.OR = [
    { name: { contains: search, mode: 'insensitive' } },
    { code: { contains: search, mode: 'insensitive' } }
  ];
}

const items = await prisma.model.findMany({ where });
```

### Controller Pattern

All controllers follow this pattern:

```typescript
export const controllerFunction = async (req: AuthRequest, res: Response) => {
  try {
    // 1. Extract and validate parameters
    const { id } = req.params;
    const { field } = req.body;

    // 2. Business logic and database operations
    const result = await prisma.model.create({
      data: { field, createdById: req.user!.id }
    });

    // 3. Return success response
    res.status(201).json({
      success: true,
      data: result,
      message: 'Success message'
    });
  } catch (error) {
    // 4. Error handling
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: 'エラーが発生しました'
    });
  }
};
```

### Route Protection Pattern

```typescript
import { authenticate, authorize } from '../middleware/auth';

// Public routes (no middleware)
router.post('/login', authController.login);

// Protected routes (requires authentication)
router.get('/suppliers', authenticate, supplierController.getAll);

// Role-restricted routes (requires specific role)
router.post('/suppliers', authenticate, authorize('ADMIN', 'MANAGER'), supplierController.create);
```

---

## Authentication & Authorization

### JWT Authentication Flow

1. **Login**: User submits email/password → Server validates → Returns JWT token + user object
2. **Token Storage**: Frontend stores token in `localStorage`
3. **API Requests**: Axios interceptor attaches token to `Authorization: Bearer <token>` header
4. **Token Validation**: Backend middleware verifies token, decodes user info, attaches to `req.user`
5. **Token Expiry**: 7 days (configurable via `JWT_EXPIRES_IN`)
6. **Auto-Logout**: 401 response triggers redirect to login page

### Password Security

- **Hashing**: bcryptjs with default salt rounds (10)
- **Storage**: Only hashed password stored in database
- **Validation**: `bcrypt.compare(plaintext, hash)` on login
- **Never Return**: Password field excluded from user responses

### Role-Based Access Control (RBAC)

**Roles**:
- **USER**: Read-only access to most resources
- **MANAGER**: Can create/update suppliers, RFQs, purchase orders
- **ADMIN**: Full access including user management

**Implementation**:
```typescript
// In middleware/auth.ts
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user!.role)) {
      return res.status(403).json({
        success: false,
        error: 'この操作を実行する権限がありません'
      });
    }
    next();
  };
};
```

### Frontend Auth Pattern

```typescript
// services/auth.service.ts
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', response.data.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.data.user));
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};
```

---

## Frontend Patterns

### React Query Usage

**Query Pattern** (for GET requests):
```typescript
import { useQuery } from '@tanstack/react-query';

const { data, isLoading, error } = useQuery({
  queryKey: ['suppliers', page, filters], // Cache key
  queryFn: () => supplierService.getAll({ page, ...filters }),
  staleTime: 5 * 60 * 1000, // 5 minutes
  retry: 1
});
```

**Mutation Pattern** (for POST/PUT/DELETE):
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: (data) => supplierService.create(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['suppliers'] }); // Refetch
  }
});
```

### Page Component Structure

```typescript
// Standard page component pattern
const PageComponent = () => {
  // 1. State and hooks
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useQuery(...);

  // 2. Event handlers
  const handleChange = (event) => { ... };

  // 3. Loading state
  if (isLoading) return <CircularProgress />;

  // 4. Error state
  if (error) return <Alert severity="error">{error.message}</Alert>;

  // 5. Main render
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4">ページタイトル</Typography>
      {/* Content */}
    </Box>
  );
};
```

### Material-UI Layout Pattern

```typescript
// Responsive grid layout
<Grid container spacing={3}>
  <Grid item xs={12} sm={6} md={4}>
    <Paper sx={{ p: 2 }}>
      {/* Content */}
    </Paper>
  </Grid>
</Grid>
```

**Breakpoints**:
- `xs`: 0px+ (mobile)
- `sm`: 600px+ (tablet)
- `md`: 900px+ (desktop)
- `lg`: 1200px+ (large desktop)

### DataGrid Pattern

```typescript
import { DataGrid, GridColDef } from '@mui/x-data-grid';

const columns: GridColDef[] = [
  { field: 'code', headerName: 'コード', width: 130 },
  { field: 'name', headerName: '名称', width: 200, flex: 1 },
  {
    field: 'status',
    headerName: 'ステータス',
    width: 120,
    renderCell: (params) => <Chip label={params.value} color="primary" />
  }
];

<DataGrid
  rows={data?.data || []}
  columns={columns}
  pagination
  paginationMode="server"
  rowCount={data?.pagination?.totalItems || 0}
  onPaginationModelChange={(model) => setPage(model.page + 1)}
/>
```

### Status Chip Color Mapping

```typescript
// Common pattern for status visualization
const getStatusColor = (status: string) => {
  switch (status) {
    case 'ACTIVE': return 'success';
    case 'INACTIVE': return 'default';
    case 'SUSPENDED': return 'error';
    case 'EVALUATION': return 'warning';
    default: return 'default';
  }
};

<Chip label={status} color={getStatusColor(status)} size="small" />
```

---

## Development Workflows

### Local Development Setup

1. **Database First**:
   ```bash
   # Start PostgreSQL
   docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres:15-alpine
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with DATABASE_URL, JWT_SECRET
   npm run prisma:generate
   npm run migrate:dev
   npm run dev  # Starts on http://localhost:3001
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   # Edit .env with VITE_API_URL=http://localhost:3001/api
   npm run dev  # Starts on http://localhost:3000
   ```

### Docker Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild after code changes
docker-compose up -d --build

# Stop all services
docker-compose down

# Complete cleanup (including database)
docker-compose down -v
```

### Database Migration Workflow

**When schema changes**:
```bash
cd backend
# Edit prisma/schema.prisma
npm run migrate:dev -- --name description_of_change
npm run prisma:generate  # Regenerate Prisma Client
```

**Production migration**:
```bash
npm run migrate  # Runs prisma migrate deploy (no prompts)
```

**Database inspection**:
```bash
npm run prisma:studio  # Opens GUI at http://localhost:5555
```

### Adding a New Feature (Step-by-Step)

#### Example: Add a "Notes" field to Supplier

1. **Update Database Schema**:
   ```prisma
   // backend/prisma/schema.prisma
   model Supplier {
     // ... existing fields
     notes String?  // Add new field
   }
   ```

2. **Create Migration**:
   ```bash
   cd backend
   npm run migrate:dev -- --name add_supplier_notes
   ```

3. **Update TypeScript Types**:
   ```typescript
   // frontend/src/types/index.ts
   export interface Supplier {
     // ... existing fields
     notes?: string;
   }
   ```

4. **Update Controller** (if needed):
   ```typescript
   // backend/src/controllers/supplier.controller.ts
   // Prisma will automatically include the new field
   ```

5. **Update Frontend**:
   ```typescript
   // frontend/src/pages/SupplierDetail.tsx
   <TextField
     label="備考"
     value={supplier.notes || ''}
     multiline
     rows={4}
   />
   ```

6. **Test**:
   - Create/update supplier with notes
   - Verify data persistence
   - Check API response includes notes

### Adding a New API Endpoint

1. **Create Controller Function**:
   ```typescript
   // backend/src/controllers/supplier.controller.ts
   export const getSupplierStats = async (req: AuthRequest, res: Response) => {
     try {
       const stats = await prisma.supplier.aggregate({
         _count: true,
         _avg: { rating: true }
       });

       res.json({
         success: true,
         data: stats
       });
     } catch (error) {
       res.status(500).json({
         success: false,
         error: 'エラーが発生しました'
       });
     }
   };
   ```

2. **Add Route**:
   ```typescript
   // backend/src/routes/supplier.routes.ts
   router.get('/stats', authenticate, supplierController.getSupplierStats);
   ```

3. **Update Frontend Service**:
   ```typescript
   // frontend/src/services/supplier.service.ts
   getStats: () => api.get('/suppliers/stats')
   ```

4. **Use in Component**:
   ```typescript
   const { data } = useQuery({
     queryKey: ['supplier-stats'],
     queryFn: supplierService.getStats
   });
   ```

---

## Coding Conventions

### TypeScript Conventions

- **Strict Mode**: Enabled in `tsconfig.json`
- **Type Inference**: Use inference where obvious, explicit types for function signatures
- **Interfaces**: Prefer interfaces over types for object shapes
- **Enums**: Use string unions instead of enums (matches Prisma)
- **Null/Undefined**: Use `?` for optional fields, avoid `null` when possible
- **Async/Await**: Always use async/await, never raw Promises or callbacks

### Naming Conventions

**Backend**:
- Files: `kebab-case.ts` (e.g., `supplier.controller.ts`)
- Classes: `PascalCase` (rare, mostly use functions)
- Functions: `camelCase` (e.g., `getAllSuppliers`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `JWT_SECRET`)
- Database models: `PascalCase` (e.g., `Supplier`, `RiskAssessment`)
- Enum values: `UPPER_SNAKE_CASE` (e.g., `RAW_MATERIAL`, `IN_PROGRESS`)

**Frontend**:
- Files: `PascalCase.tsx` for components (e.g., `SupplierDetail.tsx`)
- Files: `camelCase.ts` for services/utils (e.g., `auth.service.ts`)
- Components: `PascalCase` (e.g., `Dashboard`, `Layout`)
- Functions: `camelCase` (e.g., `handleSubmit`, `getStatusColor`)
- Hooks: `use` prefix (e.g., `useAuth`, `useSuppliers`)

### Code Organization

**Controller Organization**:
```typescript
// 1. Imports
import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';

// 2. Helper functions (if needed)
const calculateRiskLevel = (scores: number[]): string => { ... };

// 3. Controller functions (one per endpoint)
export const getAllItems = async (req: AuthRequest, res: Response) => { ... };
export const getItemById = async (req: AuthRequest, res: Response) => { ... };
export const createItem = async (req: AuthRequest, res: Response) => { ... };
```

**Component Organization**:
```typescript
// 1. Imports (React, libraries, local)
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Typography } from '@mui/material';
import { supplierService } from '../services/supplier.service';

// 2. Type definitions
interface Props { ... }

// 3. Component
const Component: React.FC<Props> = ({ prop }) => {
  // 3a. State and hooks
  const [state, setState] = useState();
  const { data } = useQuery(...);

  // 3b. Event handlers
  const handleClick = () => { ... };

  // 3c. Render helpers (optional)
  const renderSection = () => { ... };

  // 3d. Return JSX
  return ( ... );
};

// 4. Export
export default Component;
```

### Comment Conventions

**Backend**:
- Japanese comments for business logic: `// 財務リスクの計算`
- English for technical notes: `// TODO: Add caching`
- JSDoc for public functions (optional)

**Frontend**:
- Japanese for UI-related comments: `// ログインボタン`
- English for technical notes: `// FIXME: Handle loading state`

**Database (Prisma)**:
- Japanese comments for model/field descriptions: `// サプライヤー管理`
- English for technical notes: `// Cascade delete`

### Error Handling Patterns

**Backend**:
```typescript
try {
  const result = await prisma.model.findUnique({ where: { id } });

  if (!result) {
    return res.status(404).json({
      success: false,
      error: '該当するデータが見つかりません'
    });
  }

  res.json({ success: true, data: result });
} catch (error) {
  console.error('Error in function:', error);
  res.status(500).json({
    success: false,
    error: 'エラーが発生しました'
  });
}
```

**Frontend**:
```typescript
// React Query handles errors automatically
const { data, error, isError } = useQuery(...);

if (isError) {
  return (
    <Alert severity="error">
      {error.message || 'エラーが発生しました'}
    </Alert>
  );
}
```

---

## Common Tasks Guide

### Task: Add a New Page

1. **Create Page Component**:
   ```typescript
   // frontend/src/pages/NewPage.tsx
   import React from 'react';
   import { Box, Typography } from '@mui/material';

   const NewPage: React.FC = () => {
     return (
       <Box sx={{ p: 3 }}>
         <Typography variant="h4">新しいページ</Typography>
       </Box>
     );
   };

   export default NewPage;
   ```

2. **Add Route**:
   ```typescript
   // frontend/src/App.tsx
   import NewPage from './pages/NewPage';

   // In PrivateRoute section:
   <Route path="/new-page" element={<NewPage />} />
   ```

3. **Add Navigation**:
   ```typescript
   // frontend/src/components/Layout.tsx
   import NewIcon from '@mui/icons-material/New';

   // In menuItems array:
   { text: '新機能', icon: <NewIcon />, path: '/new-page' }
   ```

### Task: Add Validation to API Endpoint

```typescript
// backend/src/controllers/example.controller.ts
import { body, validationResult } from 'express-validator';

// Validation rules
export const createItemValidation = [
  body('name').notEmpty().withMessage('名前は必須です'),
  body('email').isEmail().withMessage('有効なメールアドレスを入力してください'),
  body('rating').isFloat({ min: 0, max: 5 }).withMessage('評価は0-5の範囲で入力してください')
];

// Controller with validation
export const createItem = async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }

  // Proceed with creation...
};

// In routes file:
router.post('/', authenticate, createItemValidation, createItem);
```

### Task: Add Filtering to a List

**Backend**:
```typescript
export const getAll = async (req: AuthRequest, res: Response) => {
  const { category, status, search } = req.query;

  const where: any = {};

  if (category) where.category = category;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { code: { contains: search as string, mode: 'insensitive' } }
    ];
  }

  const items = await prisma.model.findMany({ where });
  res.json({ success: true, data: items });
};
```

**Frontend**:
```typescript
const [filters, setFilters] = useState({ category: '', status: '', search: '' });

const { data } = useQuery({
  queryKey: ['items', filters],
  queryFn: () => service.getAll(filters)
});

<TextField
  label="検索"
  value={filters.search}
  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
/>
```

### Task: Add a New Dashboard Widget

```typescript
// 1. Create query for data
const { data: widgetData } = useQuery({
  queryKey: ['widget-data'],
  queryFn: () => dashboardService.getWidgetData()
});

// 2. Create component
const Widget: React.FC = () => (
  <Card>
    <CardContent>
      <Typography variant="h6">Widget Title</Typography>
      <Typography variant="h3">{widgetData?.value}</Typography>
    </CardContent>
  </Card>
);

// 3. Add to Dashboard
<Grid item xs={12} sm={6} md={3}>
  <Widget />
</Grid>
```

### Task: Format Dates Consistently

```typescript
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

// Standard format
const formattedDate = format(new Date(dateString), 'yyyy年MM月dd日', { locale: ja });

// With time
const formattedDateTime = format(new Date(dateString), 'yyyy/MM/dd HH:mm', { locale: ja });

// Relative time
import { formatDistanceToNow } from 'date-fns';
const relativeTime = formatDistanceToNow(new Date(dateString), {
  addSuffix: true,
  locale: ja
});
```

---

## Important Files Reference

### Configuration Files

| File | Purpose | Key Settings |
|------|---------|-------------|
| `backend/.env` | Backend environment variables | DATABASE_URL, JWT_SECRET, PORT |
| `frontend/.env` | Frontend environment variables | VITE_API_URL |
| `docker-compose.yml` | Multi-service orchestration | Service definitions, ports, networks |
| `backend/tsconfig.json` | TypeScript compiler settings | strict: true, target: ES2020 |
| `frontend/vite.config.ts` | Vite build configuration | Dev server port, API proxy |
| `backend/prisma/schema.prisma` | Database schema | Models, relations, enums |

### Entry Points

| File | Purpose |
|------|---------|
| `backend/src/index.ts` | Express app initialization, middleware setup, route mounting |
| `frontend/src/main.tsx` | React app initialization, providers, theme setup |
| `frontend/src/App.tsx` | Route definitions, authentication guard |

### Key Business Logic

| File | Domain | Key Functions |
|------|--------|---------------|
| `backend/src/controllers/supplier.controller.ts` | Supplier Management | CRUD, performance calculation |
| `backend/src/controllers/risk.controller.ts` | Risk Management | Risk assessment, level calculation |
| `backend/src/controllers/dashboard.controller.ts` | Analytics | Summary stats, KPIs |
| `backend/src/middleware/auth.ts` | Security | JWT validation, RBAC |

### API Clients

| File | Purpose |
|------|---------|
| `frontend/src/services/api.ts` | Axios instance, interceptors, token management |
| `frontend/src/services/auth.service.ts` | Login, logout, user state |
| `frontend/src/services/supplier.service.ts` | Supplier API calls |

---

## Testing Strategy

### Current State

**Testing is not yet implemented.** The application currently has no test files or testing framework configured.

### Recommended Testing Approach

When implementing tests, follow these patterns:

**Backend Testing**:
```bash
# Install dependencies
npm install --save-dev jest @types/jest ts-jest supertest @types/supertest

# Configure jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts']
};
```

**Test Structure**:
```typescript
// backend/src/__tests__/supplier.test.ts
import request from 'supertest';
import app from '../index';

describe('Supplier API', () => {
  let authToken: string;

  beforeAll(async () => {
    // Login and get token
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password' });
    authToken = response.body.data.token;
  });

  it('should get all suppliers', async () => {
    const response = await request(app)
      .get('/api/suppliers')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

**Frontend Testing** (React Testing Library):
```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest
```

### Manual Testing Checklist

Until automated tests are implemented, manually test:

1. **Authentication**:
   - [ ] User registration
   - [ ] Login with valid credentials
   - [ ] Login with invalid credentials
   - [ ] Token persistence across page refresh
   - [ ] Logout

2. **Supplier Management**:
   - [ ] Create new supplier
   - [ ] View supplier list with pagination
   - [ ] Filter by category, status, search
   - [ ] Update supplier information
   - [ ] Delete supplier

3. **Risk Assessment**:
   - [ ] Create risk assessment
   - [ ] Verify risk level calculation
   - [ ] View risk dashboard

4. **Purchase Orders**:
   - [ ] Create PO with items
   - [ ] Verify total amount calculation
   - [ ] Update PO status
   - [ ] Create delivery
   - [ ] Update delivery status

---

## Things to Avoid

### Security Anti-Patterns

❌ **Never** commit `.env` files with real credentials
❌ **Never** store passwords in plaintext
❌ **Never** disable authentication middleware for convenience
❌ **Never** expose sensitive data in error messages
❌ **Never** trust client-side validation alone (always validate on server)
❌ **Never** use weak JWT secrets (minimum 32 characters random string)

### Database Anti-Patterns

❌ **Never** use raw SQL queries (always use Prisma)
❌ **Never** forget to use transactions for multi-step operations
❌ **Never** fetch all records without pagination (`findMany()` without limit)
❌ **Never** cascade delete without understanding relationships
❌ **Never** modify schema without creating a migration

### API Anti-Patterns

❌ **Never** return 200 for errors (use appropriate status codes)
❌ **Never** expose database IDs in URLs without authorization check
❌ **Never** allow unbounded query parameters (always validate and limit)
❌ **Never** mutate data in GET requests
❌ **Never** skip error handling in controllers

### Frontend Anti-Patterns

❌ **Never** store sensitive data in localStorage (only token and non-sensitive user info)
❌ **Never** use inline styles when MUI's `sx` prop is available
❌ **Never** fetch data in useEffect when React Query can handle it
❌ **Never** mutate state directly (always use setState)
❌ **Never** ignore TypeScript errors (fix them, don't use `any` or `@ts-ignore`)

### Performance Anti-Patterns

❌ **Never** fetch all related data if not needed (use selective `.include()`)
❌ **Never** run queries in a loop (use batch operations or `findMany` with IDs)
❌ **Never** send large payloads (paginate or use partial responses)
❌ **Never** skip indexes on frequently queried fields
❌ **Never** use synchronous operations in async handlers

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: "Prisma Client not generated"

**Symptoms**: Import errors, `Cannot find module '@prisma/client'`

**Solution**:
```bash
cd backend
npm run prisma:generate
# If still failing:
rm -rf node_modules/.prisma
npm run prisma:generate
```

#### Issue: "Port already in use"

**Symptoms**: `EADDRINUSE: address already in use :::3001`

**Solution**:
```bash
# Find and kill the process
lsof -ti:3001 | xargs kill -9

# Or use a different port in .env
PORT=3002
```

#### Issue: "Database connection failed"

**Symptoms**: `Can't reach database server at localhost:5432`

**Solution**:
1. Check PostgreSQL is running: `pg_isready`
2. Verify DATABASE_URL in `.env`
3. Check firewall/network settings
4. For Docker: Ensure `postgres` service is healthy

#### Issue: "JWT token invalid"

**Symptoms**: 401 errors on authenticated requests

**Solution**:
1. Check JWT_SECRET matches between login and verification
2. Verify token is not expired (check JWT_EXPIRES_IN)
3. Clear localStorage and re-login
4. Ensure token format is `Bearer <token>`

#### Issue: "CORS errors"

**Symptoms**: `Access to fetch at 'http://localhost:3001' from origin 'http://localhost:3000' has been blocked by CORS policy`

**Solution**:
```typescript
// backend/src/index.ts
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
```

#### Issue: "React Query not refetching"

**Symptoms**: Stale data displayed after mutation

**Solution**:
```typescript
const mutation = useMutation({
  mutationFn: service.create,
  onSuccess: () => {
    // Invalidate relevant queries
    queryClient.invalidateQueries({ queryKey: ['items'] });
  }
});
```

#### Issue: "TypeScript type errors in Prisma models"

**Symptoms**: Type mismatches, `Property 'x' does not exist`

**Solution**:
```bash
# Regenerate Prisma Client after schema changes
npm run prisma:generate

# Restart TypeScript server in VSCode
# Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

### Debug Mode

**Backend Logging**:
```typescript
// Uncomment in backend/src/config/database.ts
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error']
});
```

**Frontend Logging**:
```typescript
// In main.tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      onError: (error) => console.error('Query error:', error),
      onSuccess: (data) => console.log('Query success:', data)
    }
  }
});
```

### Health Checks

**Backend**:
```bash
curl http://localhost:3001/health
# Should return: {"status":"ok"}
```

**Database**:
```bash
cd backend
npm run prisma:studio
# Opens Prisma Studio at http://localhost:5555
```

**Frontend**:
- Check browser console for errors
- Check Network tab for failed API requests
- Verify `VITE_API_URL` in `.env`

---

## Quick Reference

### Most Common Commands

```bash
# Development
cd backend && npm run dev        # Start backend dev server
cd frontend && npm run dev       # Start frontend dev server
docker-compose up -d             # Start all services

# Database
cd backend && npm run prisma:studio      # Open database GUI
cd backend && npm run migrate:dev        # Create migration
cd backend && npm run prisma:generate    # Regenerate client

# Build
cd backend && npm run build      # Compile TypeScript
cd frontend && npm run build     # Build production bundle

# Docker
docker-compose down -v           # Stop and remove volumes
docker-compose logs -f backend   # View backend logs
docker-compose up -d --build     # Rebuild and restart
```

### Environment Variables Quick Reference

**Backend `.env`**:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/srm_scrm?schema=public
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

**Frontend `.env`**:
```
VITE_API_URL=http://localhost:3001/api
```

### Key URLs

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Health: http://localhost:3001/health
- Prisma Studio: http://localhost:5555 (run `npm run prisma:studio`)

---

## When to Update This Document

This document should be updated when:

- ✅ New models or major schema changes are added to Prisma
- ✅ New API endpoints or major routes are created
- ✅ New pages or major UI components are added
- ✅ Authentication/authorization logic changes
- ✅ New development tools or workflows are introduced
- ✅ Major architectural decisions are made
- ✅ New environment variables are required
- ✅ Testing framework is implemented
- ✅ Deployment process changes

**Update Process**: Edit this file directly and commit with message: `docs: update CLAUDE.md - [brief description]`

---

## Additional Resources

- **API Documentation**: `/docs/API.md` (Japanese)
- **Setup Guide**: `/docs/SETUP.md` (Japanese)
- **Project README**: `/README.md` (Japanese)
- **Prisma Docs**: https://www.prisma.io/docs
- **Material-UI Docs**: https://mui.com/material-ui/getting-started/
- **React Query Docs**: https://tanstack.com/query/latest
- **Express Docs**: https://expressjs.com/

---

**Document Version**: 1.0
**Generated**: 2026-01-24
**Target Audience**: AI Assistants (Claude, GitHub Copilot, etc.)

For questions or clarifications, refer to the codebase directly or consult the documentation in `/docs/`.
