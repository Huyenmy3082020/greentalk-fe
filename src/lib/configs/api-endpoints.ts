import type { GraphicListQuery } from "@/types";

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
    UPDATE_EMAIL_CONFIG: (id: string) => `/user/add-email-config/${id}`,
    GET_EMAIL_CONFIG_DETAIL: (userId: string) => `/user/email-alert/${userId}`,
    GET_SIMPLE_GRAPH_POINT: "/account/simple-graph-point-config",
    POST_POINT_CONFIG: "/account/point-config",
    GET_FAVORITE_POINT_CONFIG: "/account/favorite-point-config",
  },
  POINT: {
    GET_POINT_TYPE_LIST: "/point/get-point-type-list",
    PULSE_POINT_PROPERTIES: "/point/pulse-point-properties",
    ANALOG_POINT_PROPERTIES: "/point/analog-point-properties",
    POINT_PROPERTIES: "/point/point-properties",
    DEMAND_SELECT_POINT: "/demand/select-points",
  },
  LIST: {
    GET: "/list/search",
    DETAIL: "/list/detail",
    DELETE: (id: string) => `/list/delete/${id}`,
    UPDATE: "/list/update",
    CONTROL_INDIVIDUAL: "/list/detail-for-update",
    ALERT_DETAIL: "/list/alert-detail",
  },
  POINT_INFO: {
    GET_LIST: "/point/search",
    DETAIL: (id: string) => `/point/detail/${id}`,
    CREATE: "/point/register",
    DELETE: `/point/delete`,
    UPDATE: `/point/update`,
  },
  POINT_CONTROL: {
    GET_LIST: "/point-control/list",
  },
  USER: {
    GET_LIST: "/user/search",
    GET_DETAIL: (id: string) => `/user/detail/${id}`,
    DELETE: "/user/delete",
    CREATE: "/user/create",
    UPDATE: (id: string) => `/user/update/${id}`,
    MENU: "/user/get-menu-items",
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
    GET_POINTS: "/group-master/get-group-points",
    GET_ALL_POINT_GROUPS: "/user/get-groups",
  },
  DATA_TYPE: {
    GET_LIST: "/data-type/get-data-type-list",
  },
  UNIT: {
    GET_LIST: "/unit/get-unit-list",
  },
  DEVICE: {
    LIST: "/devices/search",
    GET_MAKER_LIST: "/devices/device-maker",
    GET_INFO_LIST: "/devices/device-info",
    GET_DATA_LIST: "/devices/device-data",
    GET_DATA_BASE_LIST: "/devices/device-data-base",
    DELETE: `/devices/delete`,
    CREATE: "/device/create",
    UPDATE: (id: string) => `/device/update/${id}`,
    MAKER_LIST: "/devices/device-maker",
  },
  FUNCTION_TYPE: {
    GET_LIST: "/function-type/get-function-type-list",
    GET_VARIABLES_LIST: "/function-type/function-variables",
  },
  ALARM: {
    GET_LIST: "/alert/search-history",
    UPDATE_CONFIRM: "/alert/confirm",
    DOWNLOAD: "/alert/download",
    SEARCH_POPUP: "/alert-popup/search-alert",
    VIEW_POPUP: "/alert-popup/view",
    CONFIRM_POPUP: "/alert/confirm",
  },
  DEMAND_30_60: {
    GET_DEMAND_INFO: "/demand/demand-info",
    GET_OLD_CYCLE_DEMAND: "/demand/select-old-cycle",
  },
  OFFICIAL_DEMAND: {
    GET_BASE: (pointId?: number) => `/simple-demand/base/points/${pointId}`,
    GET_ANTICIPATION: (pointId?: number) => `/simple-demand/anticipation/points/${pointId}`,
    GET_POWER: (pointId?: number) => `/simple-demand/electric/points/${pointId}`,
    GET_ACTUAL: (pointId?: number) => `/simple-demand/actual/points/${pointId}`,
  },
  GRAPHIC: {
    GET: "/graphic/get-graphic-object",
    GET_LIST: (param?: GraphicListQuery) => `/graphic/get-graphic-list?name=${param?.name ?? ""}`,
    GET_POINT_STATUS: (graphicId: number, graphicObjectId: number) =>
      `/graphic/get-point-status?graphicId=${graphicId}&graphicObjectId=${graphicObjectId}`,
    CREATE: (graphicId: number, graphicObjectId: number) =>
      `/graphic/create-graph?graphicId=${graphicId}&graphicObjectId=${graphicObjectId}`,
    LOCK_SECESSION: `/graphic/lock-secession`,
    DELETE: `/graphic/delete`,
  },
  MANAGEMENT_HISTORY: {
    GET_MANAGEMENT_HISTORY: "/management-history/get-management-history",
  },
  TREND: {
    GET_TREND_DATA: "/trend/search",
  },
  MANAGEMENT_GRAPH: {
    GET_MANAGEMENT_GRAPH_INFO: "/management/management-graph-info",
  },
} as const;
