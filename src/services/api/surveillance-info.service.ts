import queryString from "query-string";

import type {
  SurveillanceInfo,
  SurveillanceInfoControlGroupRaw,
  SurveillanceInfoControlPointRaw,
  SurveillanceInfoDeleteResponse,
  SurveillanceInfoListRequest,
  SurveillanceInfoListResponse,
  SurveillanceInfoRaw,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get } from "@/services/axios";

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
   * Delete surveillance info by point id.
   */
  async deleteSurveillanceInfo(pointId: number): Promise<SurveillanceInfoDeleteResponse> {
    return await del<void>(API_ENDPOINTS.SURVEILLANCE_INFO.DELETE(pointId));
  },
};
