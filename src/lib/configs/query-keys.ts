import type {
  CyclePatternRequest,
  DeviceFilterQuery,
  DeviceDataBaseParams,
  DeviceDataParams,
  DeviceInfoByTypeParams,
  DeviceTypeParams,
  DeviceSettingParams,
  DeviceParentParams,
  DeviceCtRatingParams,
  DeviceSamplingTimeParams,
  FunctionTypeParams,
  FunctionVariablesParams,
  PointInfoListRequest,
  UserFilter,
  PointListQueryParams,
  PointControlIndividualRequest,
  DemandPointSelectQueryParams,
  ODPathParams,
  ODActualRequestBody,
  PointSelectSurvicesQuery,
  MGHistoryRequestBody,
  GraphicGetPointStatusParam,
  MGRealtimeGraphInfoQueryParams,
  GraphicListQuery,
  PointGroupSearchParams,
  PointGroupUpperGroupsParams,
  PointGroupMainGroupsParams,
  PointRegisterListParams,
  MGRealTimeViewType,
  SurveillanceInfoListParams,
  GraphicLinkMasterParam,
  SurveillanceTermDetailQueryParams,
  ControlListPointQuery,
  GetSurveillanceTermMonitoringSpecialParams,
  SurveillanceControlListParams,
  TrendQueryParams,
  DemandQueryParams,
  OldCycleDemandQueryParams,
  GetInfoSettingParams,
  ControlSettingSearchParams,
  GetControlSettingsPointTypeParams,
  GetControlSettingsUnitParams,
  ControlSettingsMode,
  pcsStatusParams,
  pcStatusSearchParams,
} from "@/types";
import type { AlarmFilterQuery } from "@/types/alarm.type";
import type {
  MinDateExportRawDataQueryParams,
  RawDataReportQueryParams,
} from "@/types/raw-report.type";

/**
 * Centralized query key definitions.
 *
 * Used to centrally define and manage `queryKey`
 * for `useQuery`, `useInfiniteQuery`, `useMutation` (invalidateQueries)
 * in React Query, helps:
 * - Avoid hard-coding queryKey scattered throughout the code
 * - Easy to reuse and refactor
 * - Ensure type-safety with `as const`
 *
 * Usage:
 *
 * useQuery({
 *   queryKey: QUERY_KEYS.AUTH.ME,
 *   queryFn: fetchMe,
 * })
 *
 * useQuery({
 *   queryKey: QUERY_KEYS.USERS.DETAIL({id}),
 *   queryFn: fetchMe,
 * })
 *
 * Example:
 *
 * USERS: {
 *    DETAIL: (id: string) => ['user', 'detail', id] as const,
 * }
 */
const POINT_GROUP_KEY = "point-group" as const;

export const QUERY_KEYS = {
  AUTH: {
    MENU: ["auth", "menu"] as const,
  },
  ACCOUNT: {
    ME: ["auth", "me"] as const,
    UPDATE_PASSWORD: ["auth", "update-password"] as const,
    UPDATE_INFORMATION: ["auth", "update-information"] as const,
    EMAIL_POINT_CONFIG: ["account", "email-point-config"] as const,
    FAVORITE_POINT_CONFIG: (demandType: number) =>
      ["account", "favorite-point-config", demandType] as const,
    SIMPLE_GRAPH_POINT_CONFIG: ["account", "simple-graph-point-config"] as const,
    POINT_CONFIG: ["account", "point-config"] as const,
  },
  LIST: {
    POINTS: (filter?: PointListQueryParams) => ["list", "points", { ...filter }] as const,
    CONTROL_INDIVIDUAL: (query?: PointControlIndividualRequest) =>
      ["list", "control-individual", { ...query }] as const,
    ALERT_DETAIL: (query?: PointSelectSurvicesQuery) =>
      ["list", "alert-detail", { ...query }] as const,
  },
  POINT: {
    GET_POINT_TYPE_LIST: ["point", "point-type-list"] as const,
    GET_PULSE_POINT_PROPERTIES: ["point", "pulse-point-properties"] as const,
    GET_ANALOG_POINT_PROPERTIES: ["point", "analog-point-properties"] as const,
    GET_POINT_PROPERTIES: (dataTypeNumber: number, functionVariableNumber?: number) =>
      ["point", "point-properties", dataTypeNumber, functionVariableNumber] as const,
    GET_DEMAND_POINT_UN_SELECT: (queryParams: DemandPointSelectQueryParams) =>
      ["point", "demand", "select", queryParams] as const,
    GET_POINT_DETAIL: (pointId: string) => ["point", "detail", pointId] as const,
    GET_CONTROL_INDIVIDUAL: (pointId: number) => ["point", "control-individual", pointId] as const,
  },
  POINT_INFO: {
    GET_LIST: (payload?: PointInfoListRequest) => ["point-info", "lists", { ...payload }] as const,
    GET_DETAIL: (pointInfoId: string) => ["point-info", "detail", pointInfoId] as const,
  },
  POINT_CONTROL: {
    GET_LIST: (param?: ControlListPointQuery) => ["point-control", "lists", param] as const,
    GET_GROUP_CONTROL_LIST: ["point-control", "group-lists"] as const,
    GET_DETAIL: (pointId: string) => ["point-control", "detail", pointId] as const,
    GET_MONITORING: (controlPointIdBase: number, surveillanceType: number, periodGroupId: number) =>
      ["point-control", "monitoring", controlPointIdBase, surveillanceType, periodGroupId] as const,
    GET_SETTINGS: (pointId: string) => ["point-control", "settings", pointId] as const,
    INIT_PRIORITY: ["point-control", "init-priority"] as const,
  },
  SURVEILLANCE_INFO: {
    GET_LIST: (payload?: SurveillanceInfoListParams) =>
      ["surveillance-info", "lists", { ...payload }] as const,
    GET_DETAIL: (surveillanceId?: string) =>
      ["surveillance-info", "detail", surveillanceId] as const,
    GET_ALERT_HISTORY: (surveillanceId?: string) =>
      ["surveillance-info", "alert", surveillanceId] as const,
  },
  SURVEILLANCE_INFO_SETTING: {
    base: ["surveillance-info-setting"],
    get: (params: GetInfoSettingParams) => ["surveillance-info-setting", "get", params],
  },
  SURVEILLANCE_TERM: {
    GET_TERM_DETAIL: (params?: SurveillanceTermDetailQueryParams) =>
      ["surveillance-info", "term", "detail", { ...params }] as const,
    GET_MONITORING_SPECIAL: (params?: GetSurveillanceTermMonitoringSpecialParams) =>
      ["surveillance-info", "term", "monitoring-special", { ...params }] as const,
  },
  SURVEILLANCE_CONTROL: {
    GET_LIST: (payload?: SurveillanceControlListParams) =>
      ["surveillance-control", "lists", { ...payload }] as const,
    GET_LIST_POINT: (groupId?: string) => ["surveillance-control", "lists-point", groupId] as const,
  },
  PCS_STATUS: {
    GET_LIST_DEVICE: () => ["pcs-status", "list-device"] as const,
    GET_STATUS: (params: pcsStatusParams) => ["pcs-status", "list-status", { ...params }] as const,
    GET_STATUS_SEARCH: (params: pcStatusSearchParams) =>
      ["pcs-status", "list-status-search", { ...params }] as const,
  },
  USER: {
    LIST: (filter?: UserFilter) => ["user", "list", { ...filter }] as const,
    DETAIL: (id: string) => ["user", "detail", id] as const,
    EMAIL_CONFIG: (id: string) => ["user", "email-config", id] as const,
    MENU_ITEMS: (userType: number) => ["user", "menu-items", userType] as const,
    USER_GROUPS: () => ["user", "user-groups"] as const,
  },
  CYCLE_PATTERN: {
    GET_LIST: (payload?: CyclePatternRequest) =>
      ["cycle-pattern", "lists", { ...payload }] as const,
    GET_DETAIL: (cyclePatternId: string) => ["cycle-pattern", "detail", cyclePatternId] as const,
  },
  POINT_GROUP: {
    GET_LIST: [POINT_GROUP_KEY, "lists"] as const,
    GET_POINTS: [POINT_GROUP_KEY, "points"] as const,
    SEARCH: (params?: PointGroupSearchParams) =>
      [POINT_GROUP_KEY, "search", { ...params }] as const,
    GET_UPPER_GROUPS: (params?: PointGroupUpperGroupsParams) =>
      [POINT_GROUP_KEY, "upper-groups", { ...params }] as const,
    GET_POINT_REGISTER_LIST: (params: PointRegisterListParams) =>
      [POINT_GROUP_KEY, "point-register-list", { ...params }] as const,
    GET_POINT_LIST: (groupId: number) => [POINT_GROUP_KEY, "point-list", groupId] as const,
    GET_MAIN_GROUPS: (params?: PointGroupMainGroupsParams) =>
      [POINT_GROUP_KEY, "main-groups", { ...params }] as const,
    GET_SUB_GROUP_LIST: (groupId: number) => [POINT_GROUP_KEY, "sub-group-list", groupId] as const,
    GET_SUB_POINT_LIST: (groupId: number) => [POINT_GROUP_KEY, "sub-point-list", groupId] as const,
    GET_DATA_TYPE_LIST: [POINT_GROUP_KEY, "data-type-list"] as const,
    DETAIL: (groupId: number) => [POINT_GROUP_KEY, "detail", groupId] as const,
  },
  DATA_TYPE: {
    GET_LIST: ["data-type", "lists"] as const,
  },
  UNIT: {
    GET_LIST: ["unit", "lists"] as const,
  },
  DEVICE: {
    LIST: (payload?: DeviceFilterQuery) => ["device", "list", { ...payload }] as const,
    GET_MAKER_LIST: ["device", "maker-list"] as const,
    GET_INFO_LIST: (isUpdate: boolean) => ["device", "info-list", { isUpdate }] as const,
    GET_DATA_LIST: (params: DeviceDataParams) => ["device", "data-list", { ...params }] as const,
    GET_DATA_BASE_LIST: (params: DeviceDataBaseParams) =>
      ["device", "data-base-list", { ...params }] as const,
    GET_DEVICE_TYPE: (params: DeviceTypeParams) =>
      ["device", "device-type", { ...params }] as const,
    GET_DEVICE_INFO_BY_TYPE: (params: DeviceInfoByTypeParams) =>
      ["device", "device-info-by-type", { ...params }] as const,
    GET_DEVICE_SETTING: (params: DeviceSettingParams) =>
      ["device", "device-setting", { ...params }] as const,
    GET_PARENT_DEVICES: (params: DeviceParentParams) =>
      ["device", "parent-devices", { ...params }] as const,
    GET_CT_RATING: (params: DeviceCtRatingParams) =>
      ["device", "ct-rating", { ...params }] as const,
    GET_SAMPLING_TIME: (params: DeviceSamplingTimeParams) =>
      ["device", "sampling-time", { ...params }] as const,
    GET_DETAIL_DEVICE: (deviceId: string) => ["device", "detail", deviceId] as const,
    GET_POINT_BATCH: (deviceId: string) => ["device", "point-batch", deviceId] as const,
  },
  FUNCTION_TYPE: {
    GET_LIST: (params: FunctionTypeParams) => ["function-type", "list", { ...params }] as const,
    GET_VARIABLES_LIST: (params: FunctionVariablesParams) =>
      ["function-type", "variables-list", { ...params }] as const,
  },
  ALARM: {
    GET_LIST: (filter?: AlarmFilterQuery) => ["alarm", "lists", { ...filter }] as const,
    CONFIRM: ["alarm", "confirm"] as const,
    SEARCH_POPUP: ["alarm", "popup", "search"] as const,
    SEARCH_VIEW: (eventId: string) => ["alarm", "popup", "view", eventId] as const,
  },
  DEMAND_30_60: {
    GET_DEMAND_INFO: (filter: DemandQueryParams, currentTime?: number) =>
      ["demand-30-60", "demand-info", { ...filter }, currentTime] as const,
    GET_OLD_CYCLE_DEMAND: (filter: OldCycleDemandQueryParams, currentTime?: number) =>
      ["demand-30-60", "old-cycle-demand", { ...filter }, currentTime] as const,
  },
  TREND_GRAPH: {
    GET_TREND_DATA: (filter: TrendQueryParams, currentTime?: number) =>
      ["trend-graph", "trend-data", { ...filter }, currentTime] as const,
  },
  OFFICIAL_DEMAND: {
    GET_BASE: (pathParams: ODPathParams, currentTime?: number) =>
      ["simple-demand", "base", { ...pathParams }, currentTime] as const,
    GET_ANTICIPATION: (pathParams: ODPathParams, currentTime?: number) =>
      ["simple-demand", "anticipation", { ...pathParams }, currentTime] as const,
    GET_POWER: (pathParams: ODPathParams, currentTime?: number) =>
      ["simple-demand", "power", { ...pathParams }, currentTime] as const,
    GET_ACTUAL: (
      pathParams: ODPathParams,
      requestBody: ODActualRequestBody,
      currentTime?: number,
    ) => ["simple-demand", "actual", { ...pathParams }, { ...requestBody }, currentTime] as const,
  },
  GRAPHIC: {
    GET_GRAPH: (graphicId: number) => ["graphic", "get", graphicId] as const,
    GET_LIST_POINT: ["demand-30-60", "demand-info"] as const,
    LINK_MASTER: (param?: GraphicLinkMasterParam) =>
      ["graphic", "link-master", { ...param }] as const,
    GET_LIST: (param?: GraphicListQuery) => ["graphic", "get-list", { ...param }] as const,
    GET_POINT_STATUS: (query: GraphicGetPointStatusParam) =>
      ["graphic", "get-point-status", { ...query }] as const,
    CREATE_GRAPH: (query: GraphicGetPointStatusParam) =>
      ["graphic", "create", { ...query }] as const,
    LOCK_SECESSION: (query: GraphicGetPointStatusParam) =>
      ["graphic", "lock", { ...query }] as const,
    CREATE_GRAPHIC: (query: GraphicGetPointStatusParam) =>
      ["graphic", "create-graphic", { ...query }] as const,
    LIST_GRAPH: () => ["graphic", "list-graph"] as const,
    POINT_GRAPH: (graphId: number) => ["point-graph", "point-list-graph", graphId] as const,
    POINT_GRAPH_UNIT: (graphId?: number, pointId?: number) =>
      ["point-graph_unit", "point-list-graph-unit", graphId, pointId] as const,
  },
  GRAPHIC_TEMPLATE: {
    GET_LIST: () => ["graphic-template", "get-list-template"] as const,
    GET_TEMPLATE_DETAIL: (templateId?: string) => [POINT_GROUP_KEY, "detail", templateId] as const,
  },
  MANAGEMENT_GRAPH: {
    GET_REALTIME_INFO: (
      queryParams: MGRealtimeGraphInfoQueryParams,
      view: MGRealTimeViewType,
      queryKeyMeta?: Readonly<Record<string, unknown>>,
    ) =>
      [
        "management-graph",
        "management-graph-info",
        {
          ...queryParams,
          view,
        },
        queryKeyMeta ?? null,
      ] as const,
    GET_HISTORY: (payload: MGHistoryRequestBody, currentTime: number) =>
      ["management-history", "get-management-history", payload, currentTime] as const,
    GET_GROUP_INFO: ["management-graph", "management-real-time", "group"],
  },
  RAW_DATA_REPORT: {
    GET_LIST: (param: RawDataReportQueryParams) =>
      ["raw-data-report", "get-list", { ...param }] as const,
    GET_MIN_DATE: (param: MinDateExportRawDataQueryParams) =>
      ["min-date-raw-data-report", "get-time", { ...param }] as const,
  },
  DAILY_REPORT: {
    GET_LIST: (param: RawDataReportQueryParams) =>
      ["daily-report", "get-list", { ...param }] as const,
  },
  REPORT_DEMAND: {
    SEARCH_DEMAND_DATA: (groupId?: string) => ["report", "search-demand-data", groupId] as const,
  },
  DATABASE_CONSTRUCTION: {
    GET_HISTORY: ["database-construction", "history"] as const,
    GET_PAGE_DATA: ["database-construction", "page-data"] as const,
  },
  CONTROL_SETTING: {
    SEARCH: (params: ControlSettingSearchParams) =>
      ["control-setting", "search", { ...params }] as const,
    GET_POINT_TYPE: (params: GetControlSettingsPointTypeParams) =>
      ["control-setting", "point-type", { ...params }] as const,
    GET_UNIT: (mode: ControlSettingsMode, params: GetControlSettingsUnitParams) =>
      ["control-setting", "unit", mode, { ...params }] as const,
  },
} as const;
