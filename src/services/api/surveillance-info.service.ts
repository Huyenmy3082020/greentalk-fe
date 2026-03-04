import queryString from "query-string";

import type {
  ApiResponse,
  SurveillanceInfo,
  SurveillanceInfoAlertHistory,
  SurveillanceInfoAlertHistoryRaw,
  SurveillanceInfoAlertHistoryRawResponse,
  SurveillanceInfoAlertHistoryRequest,
  SurveillanceInfoControlGroupRaw,
  SurveillanceInfoControlPointRaw,
  SurveillanceInfoDeletePeriodGroupRequest,
  SurveillanceInfoDeleteResponse,
  SurveillanceInfoDetail,
  SurveillanceInfoDetailRawPoint,
  SurveillanceInfoDetailRawResponse,
  SurveillanceInfoDetailRawRow,
  SurveillanceInfoListRequest,
  SurveillanceInfoListResponse,
  SurveillanceInfoRaw,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get } from "@/services/axios";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toSafeNumber = (value: unknown): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toSafeString = (value: unknown): string =>
  (value === null || value === undefined ? "" : String(value)).trim();

const toValueList = (values: Array<string | null> | null | undefined): string[] =>
  (values ?? []).map((item) => toSafeString(item)).filter(Boolean);

const parseSurveillanceIds = (surveillanceId: string | null | undefined): number[] =>
  (surveillanceId ?? "")
    .split("_")
    .map((value) => toSafeNumber(value))
    .filter((value) => value > 0);

const extractDataPayload = <T>(response: ApiResponse<T>): T => {
  if (isRecord(response) && "data" in response) {
    return response.data as T;
  }

  return response as unknown as T;
};

const mapControlPoint = (item: SurveillanceInfoControlPointRaw) => {
  return {
    pointId: item.pointid ?? 0,
    pointName: item.name ?? "",
    canAccessControlDetail: item.authflag === 1,
  };
};

const mapControlGroup = (item: SurveillanceInfoControlGroupRaw) => {
  return {
    periodGroupId: item.periodGroupId ?? 0,
    surveillanceName: item.name ?? "",
    controlPoints: (item.surveillPointList ?? [])
      .map(mapControlPoint)
      .filter((point) => point.pointId > 0 && point.pointName !== ""),
  };
};

const mapSurveillanceInfo = (item: SurveillanceInfoRaw): SurveillanceInfo => {
  const denyDeletePointNames =
    item.delpointname
      ?.split(",")
      .map((pointName) => pointName.trim())
      .filter(Boolean) ?? [];

  return {
    pointId: item.id ?? 0,
    pointKind: item.kind ?? "",
    pointName: item.name ?? "",
    canDelete: item.delete === 0,
    denyDeletePointNames,
    surveillanceControls: (item.surveillanceControlInfoList ?? [])
      .map(mapControlGroup)
      .filter((controlGroup) => controlGroup.surveillanceName !== ""),
  };
};

const mapDetailPoint = (item: SurveillanceInfoDetailRawPoint) => {
  const pointId = toSafeNumber(item.pointId);
  const pointName = toSafeString(item.pointName);

  return {
    pointId,
    pointName,
    canAccessControlDetail: toSafeNumber(item.userCheck) === 1,
  };
};

const mapDetailRow = (item: SurveillanceInfoDetailRawRow) => {
  const periodGroupId = toSafeNumber(item.periodGroupId);

  return {
    periodGroupId,
    periodGroupName: toSafeString(item.periodGroupName),
    surveillanceTypeName: toSafeString(item.surveillanceTypeName),
    surveillanceIds: parseSurveillanceIds(item.surveillanceId),
    desiredValue: toSafeString(item.desiredValue),
    upperAlertValue: toValueList(item.upperAlertValue),
    upperAlertRestorationValue: toValueList(item.upperAlertRestorationValue),
    lowerAlertValue: toValueList(item.lowerAlertValue),
    lowerAlertRestorationValue: toValueList(item.lowerAlertRestorationValue),
    controlPoints: (item.pointList ?? [])
      .map(mapDetailPoint)
      .filter((point) => point.pointId > 0 && point.pointName !== ""),
  };
};

const deriveDetailMode = (
  demandFlg: unknown,
  analogFlg: unknown,
): SurveillanceInfoDetail["mode"] => {
  if (toSafeNumber(demandFlg) === 1) return "demand";
  if (toSafeNumber(analogFlg) === 1) return "analog";
  return "schedule_cycle";
};

const mapSurveillanceInfoDetail = (
  payload: SurveillanceInfoDetailRawResponse,
  pointId: number,
): SurveillanceInfoDetail => {
  const rows = (payload.surveillanceInfoDetailBeanList ?? [])
    .map(mapDetailRow)
    .filter((row) => row.periodGroupId > 0);

  const selectedPeriodGroupId = toSafeNumber(payload.hidePeriodGroupId);

  return {
    pointId: toSafeNumber(payload.pointId) || pointId,
    pointName: toSafeString(payload.pointName),
    deviceName: toSafeString(payload.deviceName),
    measureType: toSafeString(payload.measureType),
    mode: deriveDetailMode(payload.demandFlg, payload.analogFlg),
    selectedPeriodGroupId: selectedPeriodGroupId > 0 ? selectedPeriodGroupId : null,
    rows,
  };
};

const resolveAlertHistoryRawList = (
  payload: SurveillanceInfoAlertHistoryRaw[] | SurveillanceInfoAlertHistoryRawResponse,
): SurveillanceInfoAlertHistoryRaw[] => {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return [];

  const ngReason = toSafeString(payload.ngReason);
  if (ngReason && ngReason !== "success") return [];

  if (Array.isArray(payload.data)) {
    return payload.data as SurveillanceInfoAlertHistoryRaw[];
  }

  if (Array.isArray(payload.content)) {
    return payload.content as SurveillanceInfoAlertHistoryRaw[];
  }

  return [];
};

const mapAlertHistory = (item: SurveillanceInfoAlertHistoryRaw): SurveillanceInfoAlertHistory => {
  return {
    alertOutbreakTime: item.alertOutbreakTime,
    alertTypeName: toSafeString(item.alertTypeName),
    alertLevelName: toSafeString(item.alertLevelName),
    alertRestorationTime: item.alertRestorationTime,
    demandAnticipationValue: toSafeString(item.demandAnticipationValue),
    alertValue: toSafeString(item.alertValue),
    backgroundColor: toSafeString(item.bgcolor),
  };
};

export const surveillanceInfoService = {
  /**
   * Get surveillance info list.
   */
  async getSurveillanceInfoList(
    payload?: SurveillanceInfoListRequest,
  ): Promise<SurveillanceInfo[]> {
    const queryParams = payload ? queryString.stringify(payload) : "";
    const response = await get<SurveillanceInfoListResponse>(
      `${API_ENDPOINTS.SURVEILLANCE_INFO.GET_LIST}?${queryParams}`,
    );

    return (response.data.content ?? [])
      .map(mapSurveillanceInfo)
      .filter((item) => item.pointId > 0 && item.pointName !== "");
  },

  /**
   * Get surveillance detail by point id.
   */
  async getSurveillanceInfoDetail(pointId: number): Promise<SurveillanceInfoDetail> {
    const response = await get<SurveillanceInfoDetailRawResponse>(
      API_ENDPOINTS.SURVEILLANCE_INFO.GET_DETAIL(pointId),
    );
    const payload = extractDataPayload(response);

    return mapSurveillanceInfoDetail(payload, pointId);
  },

  /**
   * Get surveillance alert history by surveillance id.
   */
  async getSurveillanceAlertHistory(
    payload: SurveillanceInfoAlertHistoryRequest,
  ): Promise<SurveillanceInfoAlertHistory[]> {
    const queryParams = queryString.stringify(payload);
    const response = await get<
      SurveillanceInfoAlertHistoryRaw[] | SurveillanceInfoAlertHistoryRawResponse
    >(`${API_ENDPOINTS.SURVEILLANCE_INFO.GET_ALERT_HISTORY}?${queryParams}`);

    const rawPayload = extractDataPayload(response);
    const alertHistoryRawList = resolveAlertHistoryRawList(rawPayload);

    return alertHistoryRawList.map(mapAlertHistory);
  },

  /**
   * Delete surveillance info by point id.
   */
  async deleteSurveillanceInfo(pointId: number): Promise<SurveillanceInfoDeleteResponse> {
    return await del<void>(API_ENDPOINTS.SURVEILLANCE_INFO.DELETE(pointId));
  },

  /**
   * Delete surveillance by point id and period group id.
   */
  async deleteSurveillancePeriodGroup(
    payload: SurveillanceInfoDeletePeriodGroupRequest,
  ): Promise<SurveillanceInfoDeleteResponse> {
    return await del<void>(
      API_ENDPOINTS.SURVEILLANCE_INFO.DELETE_PERIOD_GROUP(payload.pointId, payload.periodGroupId),
    );
  },
};
