import type {
  GetInfoSettingParams,
  SurveillanceInfoSettingRequestBody,
  SurveillanceInfoSettingResponse,
} from "@/types/surveillance-info-setting.types";

import { API_ENDPOINTS } from "@/lib/configs/api-endpoints";
import { get, post } from "@/services/axios";

export const surveillanceInfoSettingService = {
  getInfoSetting: async (
    params: GetInfoSettingParams,
  ): Promise<SurveillanceInfoSettingResponse> => {
    const response = await get<SurveillanceInfoSettingResponse>(
      API_ENDPOINTS.SURVEILLANCE_INFO_SETTING.GET,
      { params },
    );
    return response.data;
  },

  saveInfoSetting: async (payload: SurveillanceInfoSettingRequestBody): Promise<void> => {
    await post(API_ENDPOINTS.SURVEILLANCE_INFO_SETTING.SAVE, payload);
  },
};
