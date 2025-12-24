# Security Guide

This document describes the security measures implemented in the project.

## 🔐 Authentication & Authorization

### Token Storage

**Current:** localStorage

- ✅ Easy to implement
- ⚠️ Vulnerable to XSS attacks

**Recommendation:** httpOnly Cookies (requires backend support)

- ✅ More secure
- ✅ Not accessible from JavaScript
- ⚠️ Requires CSRF protection

### Token Refresh

Tokens are automatically refreshed when expired:

```typescript
// src/services/axios.ts
if (error.response.status === 401 && !originalRequest._retry) {
  // Refresh token logic
}
```

## 🛡️ XSS Protection

### React Auto-escaping

React automatically escapes user input in JSX:

```tsx
// ✅ Safe
<div>{userInput}</div>

// ⚠️ Dangerous - use only when absolutely necessary
<div dangerouslySetInnerHTML={{ __html: userInput }} />
```

### Content Security Policy (CSP)

You can add CSP headers in production:

```html
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
/>
```

## 🔒 CSRF Protection

### Axios Configuration

```typescript
axiosInstance.defaults.withCredentials = true;
```

Ensure cookies are sent with requests (requires backend support).

## 🚫 Input Validation

### Client-side Validation

Use Zod for validation:

```typescript
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
```

**Note:** Client-side validation is for UX only. **Always validate on the server!**

## 🔐 Environment Variables

### Secure Storage

Environment variables are validated with Zod:

```typescript
// src/lib/configs/env.ts
const envSchema = z.object({
  VITE_API_URL: z.string().url(),
});
```

**Do not commit:**

- `.env` files
- API keys
- Secrets

## 🛡️ Route Protection

### Middleware

Routes are protected with middleware:

```typescript
{
  path: 'dashboard',
  middleware: [authMiddleware],
  // ...
}
```

## 📋 Security Checklist

### Before Production

- [ ] Review all environment variables
- [ ] Enforce HTTPS only
- [ ] Set secure cookie flags (httpOnly, secure, sameSite)
- [ ] Implement CSP headers
- [ ] Review third-party dependencies
- [ ] Enable security headers (HSTS, X-Frame-Options, etc.)
- [ ] Regular security audits
- [ ] Keep dependencies updated

### Dependencies

```bash
# Check for vulnerabilities
pnpm audit

# Update dependencies
pnpm update
```

## 🔍 Security Best Practices

1. **Never trust client-side data**
2. **Always validate on server**
3. **Use HTTPS in production**
4. **Sanitize user input**
5. **Keep dependencies updated**
6. **Use secure token storage**
7. **Implement rate limiting** (backend)
8. **Log security events**

## 🚨 Reporting Security Issues

If you discover a security vulnerability, please:

1. **DO NOT** create a public issue
2. Contact the team lead directly
3. Provide a detailed description of the vulnerability
4. Wait for a fix before disclosure

---

**Last Updated:** 2025-01-XX
