import queryString from "query-string";

import { get } from "../axios";

import type {
  AnalogPoint,
  ApiListData,
  PointInfoProperties,
  PointInfoPropertiesQueryParams,
  PointType,
  PulsePoint,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointService = {
  /**
   * Get point type list
   */
  async getPointTypeList(): Promise<PointType[]> {
    const response = await get<PointType[]>(API_ENDPOINTS.POINT.GET_POINT_TYPE_LIST);
    return response.data;
  },
  /**
   * Get pulse point properties
   */
  async getPulsePointProperties(): Promise<ApiListData<PulsePoint>> {
    const response = await get<ApiListData<PulsePoint>>(API_ENDPOINTS.POINT.PULSE_POINT_PROPERTIES);
    return response.data;
  },
  /**
   * Get analog point properties
   */
  async getAnalogPointProperties(): Promise<ApiListData<AnalogPoint>> {
    const response = await get<ApiListData<AnalogPoint>>(
      API_ENDPOINTS.POINT.ANALOG_POINT_PROPERTIES,
    );
    return response.data;
  },
  /**
   * Get point properties
   */
  async getPointProperties(
    queryParms: PointInfoPropertiesQueryParams,
  ): Promise<ApiListData<PointInfoProperties>> {
    const query = queryString.stringify(queryParms);
    const response = await get<ApiListData<PointInfoProperties>>(
      `${API_ENDPOINTS.POINT.POINT_PROPERTIES}?${query}`,
    );
    return response.data;
  },
};
