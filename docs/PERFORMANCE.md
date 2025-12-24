# Performance Optimization Guide

This document describes the performance optimizations implemented in the project.

## 📦 Bundle Optimization

### Code Splitting

The project uses manual code splitting in `vite.config.ts`:

```typescript
manualChunks: {
  'vendor-react': ['react', 'react-dom'],
  'vendor-router': ['react-router'],
  'vendor-ui': ['@radix-ui/*'],
  'vendor-tanstack': ['@tanstack/*'],
  'vendor-axios': ['axios'],
}
```

**Benefits:**

- Reduces initial bundle size
- Better caching (vendor code changes less often)
- Parallel loading

### Lazy Loading Routes

Routes are lazy loaded to reduce initial bundle:

```typescript
const Dashboard = lazy(() => import("@app/dashboard/layout"));
```

## 🔍 Bundle Analysis

### Analyze Bundle Size

```bash
pnpm build --mode analyze
```

After building, open `dist/stats.html` to view the bundle analysis.

## ⚡ React Optimizations

### React Compiler

The project uses the React Compiler to automatically optimize:

```typescript
react({
  babel: {
    plugins: [["babel-plugin-react-compiler"]],
  },
});
```

### React Query Caching

React Query is configured with a caching strategy:

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});
```

## 🖼️ Image Optimization

### Best Practices

1. **Lazy load images:**

   ```tsx
   <img loading="lazy" src={imageUrl} alt="..." />
   ```

2. **Use WebP format** when possible

3. **Responsive images:**
   ```tsx
   <img
     srcSet="image-320w.webp 320w, image-640w.webp 640w"
     sizes="(max-width: 640px) 320px, 640px"
   />
   ```

## 📊 Performance Monitoring

### Web Vitals

You can add monitoring for:

- LCP (Largest Contentful Paint)
- FID (First Input Delay)
- CLS (Cumulative Layout Shift)

### React DevTools Profiler

Use React DevTools Profiler to identify performance bottlenecks.

## 🚀 Build Optimizations

### Minification

- **JavaScript:** esbuild (faster than terser)
- **CSS:** Minified automatically

### Tree Shaking

Vite automatically tree-shakes unused code. Ensure:

- Import specific exports: `import { Button } from './Button'`
- Avoid `import *` unless necessary

## 📈 Best Practices

1. **Memoization:** Use `React.memo`, `useMemo`, `useCallback` where appropriate
2. **Virtual Scrolling:** For long lists
3. **Debounce/Throttle:** For search, scroll events
4. **Code Splitting:** Lazy load routes and heavy components
5. **Cache Strategy:** Use React Query cache effectively

## 🔧 Development Tools

### Bundle Analyzer

```bash
pnpm analyze
```

### Performance Profiling

Use Chrome DevTools:

1. Open DevTools → Performance tab
2. Record performance
3. Analyze results

---

**Last Updated:** 2025-01-XX
