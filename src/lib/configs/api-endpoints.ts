export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh-token",
    ME: "/auth/me",
    MENU: "/menu",
  },
  // USER: { ... },
  // PRODUCT: { ... },
} as const;
