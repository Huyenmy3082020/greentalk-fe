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
    POST_EMAIL_CONFIG: "/account/me/email-alert-config",
    GET_EMAIL_CONFIG: "/account/me/email-alert-config",
    GET_SIMPLE_GRAPH_POINT: "/account/simple-graph-point-config",
    POST_SIMPLE_GRAPH_POINT: "/account/simple-graph-point-config",
    POST_FAVORITE_POINT_CONFIG: "/account/favorite-point-config",
    GET_FAVORITE_POINT_CONFIG: "/account/favorite-point-config",
  },
  POINT: {
    GET_POINT_TYPE_LIST: "/point/get-point-type-list",
  },
  LIST: {
    GET: "/list/list",
    DETAIL: (id: string) => `/list/detail/${id}`,
    DELETE: (id: string) => `/list/delete/${id}`,
    UPDATE: (id: string) => `/list/delete/${id}`,
  },
  POINT_INFO: {
    GET_LIST: "/point/search",
    DETAIL: (id: string) => `/point-info/detail/${id}`,
    CREATE: "/point-info/create",
    DELETE: `/point/delete`,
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
    GET_LIST: "/cycle-pattern/search",
    GET_DETAIL: (cyclePatternId: string) => `/cycle-pattern/detail/${cyclePatternId}`,
    DELETE: (cyclePatternId: string) => `/cycle-pattern/delete/${cyclePatternId}`,
    CREATE: "/cycle-pattern/create",
    UPDATE: (cyclePatternId: number) => `/cycle-pattern/update/${cyclePatternId}`,
  },
  POINT_GROUP: {
    GET_LIST: "/group-master/get-group-list",
    DELETE: (pointGroupId: string) => `/group-master/delete/${pointGroupId}`,
  },
  DATA_TYPE: {
    GET_LIST: "/data-type/get-data-type-list",
  },
  UNIT: {
    GET_LIST: "/unit/get-unit-list",
  },
  DEVICE: {
    LIST: "/devices/search",
    DELETE: "devices/delete",
    CREATE: "/device/create",
    UPDATE: (id: string) => `/device/update/${id}`,
    MAKER_LIST: "/devices/device-maker",
  },
} as const;
