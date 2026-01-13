export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh-token",
    MENU: "/menu",
  },
  ACCOUNT: {
    ME: "/account/me",
    UPDATE_INFORMATION: "/account/me/information",
    UPDATE_PASSWORD: "/account/me/password",
  },
  LIST: {
    GET: "/list/list",
    DETAIL: (id: string) => `/list/detail/${id}`,
    DELETE: (id: string) => `/list/delete/${id}`,
    UPDATE: (id: string) => `/list/delete/${id}`,
  },
  POINT_INFO: {
    GET_LIST: "/point-info/list",
    DETAIL: (id: string) => `/point-info/detail/${id}`,
    CREATE: "/point-info/create",
    DELETE: (id: string) => `/point-info/delete/${id}`,
    UPDATE: (id: string) => `/point-info/update/${id}`,
  },
  POINT_CONTROL: {
    GET_LIST: "/point-control/list",
  },
  USER: {
    GET_LIST: "/user/list",
    DELETE: (userId: string) => `/user/delete/${userId}`,
  },
  CYCLE_PATTERN: {
    GET_LIST: "/cycle-pattern/list",
    DELETE: (cyclePatternId: string) => `/cycle-pattern/delete/${cyclePatternId}`,
    CREATE: "/cycle-pattern/create",
    UPDATE: (id: string) => `/cycle-pattern/update/${id}`,
  },
} as const;
