# Architecture Overview

This document describes the overall architecture of the project.

## 🏗️ Tech Stack

- **Framework:** React 19
- **Build Tool:** Vite 7
- **Language:** TypeScript 5.9
- **Routing:** React Router v7
- **State Management:** Zustand 5
- **Data Fetching:** TanStack Query (React Query) 5
- **HTTP Client:** Axios
- **UI Library:** Shadcn/ui (Radix UI)
- **Styling:** Tailwind CSS 4
- **Form:** React Hook Form + Zod
- **i18n:** i18next

## 📁 Project Structure

```
green-talk-fe/
├── src/
│   ├── app/                    # Application pages/routes
│   │   ├── auth/               # Auth pages
│   │   └── dashboard/          # Dashboard pages
│   │
│   ├── components/             # Reusable components
│   │   ├── atoms/              # Atomic Design: Atoms
│   │   ├── molecules/          # Atomic Design: Molecules
│   │   ├── organisms/          # Atomic Design: Organisms
│   │   ├── layouts/            # Layout components
│   │   └── ui/                 # Shadcn UI components
│   │
│   ├── hooks/                  # Custom React hooks
│   │   └── index.ts            # Hook exports
│   │
│   ├── lib/                    # Utilities & helpers
│   │   ├── configs/            # Configuration files
│   │   │   ├── api-endpoints.ts    # API endpoints constants
│   │   │   ├── date-format.ts      # Date format constants
│   │   │   ├── env.ts              # Environment variables
│   │   │   ├── pagination.ts       # Pagination constants
│   │   │   ├── query-keys.ts       # React Query keys
│   │   │   ├── routes.ts           # Frontend routes
│   │   │   ├── storage-keys.ts     # LocalStorage keys
│   │   │   ├── validation.ts       # Validation rules
│   │   │   └── index.ts            # Config exports
│   │   ├── constants/          # App constants
│   │   │   ├── error-code.ts       # Error codes enum
│   │   │   └── index.ts            # Constants exports
│   │   ├── error-handler.ts    # Error handling utilities
│   │   └── utils.ts            # Utility functions
│   │
│   ├── middleware/            # Route middleware
│   │   └── auth.ts             # Auth middleware
│   │
│   ├── providers/              # React context providers
│   │   ├── query-client.tsx    # React Query provider
│   │   └── router.tsx           # Router provider
│   │
│   ├── services/               # API services
│   │   ├── api/                # API service functions
│   │   │   ├── auth.service.ts     # Auth service
│   │   │   └── index.ts            # Service exports
│   │   ├── hooks/               # Service hooks
│   │   │   ├── useAuth.ts          # Auth hook
│   │   │   └── index.ts            # Hook exports
│   │   └── axios.ts             # Axios instance & interceptors
│   │
│   ├── stores/                 # Zustand stores
│   │   ├── auth.store.ts       # Auth store
│   │   └── index.ts            # Store exports
│   │
│   └── types/                  # TypeScript types
│       ├── api.types.ts        # API response types
│       ├── auth.types.ts       # Auth-related types
│       ├── common.types.ts     # Common utility types
│       ├── error.types.ts      # Error types
│       └── index.ts            # Type exports
│
├── docs/                       # Documentation
├── public/                     # Static assets
└── .github/                    # GitHub workflows
```

## 🔄 Data Flow

### Authentication Flow

```
User Login
  ↓
useAuth hook (src/services/hooks/useAuth.ts)
  ↓
authService.login() (src/services/api/auth.service.ts)
  ↓
API Call via axiosInstance (src/services/axios.ts)
  ↓
Success → Update Zustand Store (src/stores/auth.store.ts)
  ↓
Update localStorage (STORAGE_KEYS from src/lib/configs/storage-keys.ts)
  ↓
Redirect to Dashboard (ROUTES from src/lib/configs/routes.ts)
```

### Data Fetching Flow

```
Component
  ↓
useQuery / useMutation (React Query)
  ↓
Service Function (src/services/api/)
  ↓
Axios Instance (src/services/axios.ts)
  ↓
API
  ↓
Response → React Query Cache
  ↓
Component Re-render
```

### Error Handling Flow

```
API Error
  ↓
Axios Interceptor (src/services/axios.ts)
  ↓
handleError() (src/lib/error-handler.ts)
  ↓
Convert to AppError (src/types/error.types.ts)
  ↓
Show Toast / Redirect (if auth error)
```

## 🛡️ Error Handling

Error handling is organized in `src/lib/` and `src/types/`:

1. **Error Types** (`src/types/error.types.ts`): Defines ErrorCode enum and AppError interface
2. **Error Handler** (`src/lib/error-handler.ts`):
   - Convert Axios errors to AppError format
   - Show error toast notifications
   - Handle authentication errors and redirects
3. **Axios Interceptor** (`src/services/axios.ts`): Handles HTTP errors (401, 403, 500, etc.)
4. **Error Boundary** (`src/app/error-boundary.tsx`): Catches React runtime errors

## 🔐 Security

- **Token Storage:** localStorage (can be migrated to httpOnly cookies)
- **Token Refresh:** Automatically refresh when token expires
- **Route Protection:** Middleware checks authentication
- **XSS Protection:** React auto-escaping
- **CSRF Protection:** withCredentials in Axios

## 📦 State Management Strategy

- **Server State:** TanStack Query (caching, refetching, mutations)
  - Query keys are defined in `src/lib/configs/query-keys.ts`
  - Service hooks are in `src/services/hooks/`
- **Client State:** Zustand (auth, UI state)
  - Stores under `src/stores/`
- **Form State:** React Hook Form (local form state)
- **URL State:** React Router (query params, route params)

## 🎨 Styling Strategy

- **Utility-first:** Tailwind CSS
- **Component Library:** Shadcn/ui (customizable)
- **Theme:** Dark/Light mode support
- **Responsive:** Mobile-first approach

## 🌐 Internationalization

- **Library:** i18next + react-i18next
- **Language Detection:** Browser language
- **Translation Files:** JSON files in `public/locales`
- **Namespaces:** Common, feature-specific

## 🧪 Testing Strategy

- **Unit Tests:** Vitest
- **Component Tests:** React Testing Library
- **E2E Tests:** (TBD)
- **Coverage:** Aim for >80%

## 🚀 Build & Deployment

- **Build Tool:** Vite
- **Bundle Analysis:** (TBD)
- **CI/CD:** GitHub Actions
- **Environment:** Development, Staging, Production

## 📈 Performance Optimization

- **Code Splitting:** Route-based lazy loading
- **Bundle Optimization:** Manual chunks configuration
- **Image Optimization:** (TBD)
- **Caching:** React Query cache + HTTP cache headers

## 📚 Key Conventions

### Import Paths

The project uses path aliases defined in `tsconfig.json`:

- `@/` → `src/`
- `@app/` → `src/app/`
- `@components/` → `src/components/`
- `@lib/` → `src/lib/`
- `@hooks/` → `src/hooks/`
- `@services/` → `src/services/`
- `@stores/` → `src/stores/`
- `@types/` → `src/types/`

### Configuration Organization

All configs are organized in `src/lib/configs/`:

- **api-endpoints.ts**: API endpoint paths
- **routes.ts**: Frontend route paths
- **env.ts**: Environment variables validation
- **storage-keys.ts**: LocalStorage key constants
- **query-keys.ts**: React Query key factories
- **pagination.ts**: Pagination defaults
- **validation.ts**: Validation rules
- **date-format.ts**: Date format constants

### Type Organization

Types are organized by domain in `src/types/`:

- **api.types.ts**: API response/request types
- **auth.types.ts**: Authentication-related types
- **common.types.ts**: Common utility types
- **error.types.ts**: Error types and ErrorCode enum

### Service Organization

Services are organized under `src/services/`:

- **api/**: API service functions (auth.service.ts, etc.)
- **hooks/**: Service hooks (useAuth.ts, etc.)
- **axios.ts**: Axios instance with interceptors

---

**Last Updated:** 2025-01-XX
