export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh-token",
    MENU: "/menu",
  },
  ACCOUNT: {
    ME: "/account/me",
  },
  LIST: {
    GET: "/list/list",
    DETAIL: (id: string) => `/list/detail/${id}`,
    DELETE: (id: string) => `/list/delete/${id}`,
    UPDATE: (id: string) => `/list/delete/${id}`,
  },
} as const;
