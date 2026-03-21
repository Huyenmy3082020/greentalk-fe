import { useMutation, useQuery } from "@tanstack/react-query";
import { type AxiosError } from "axios";

import type { GetInfoSettingParams, SurveillanceInfoSettingResponse } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { surveillanceInfoSettingService } from "@/services/api/surveillance-info-setting.service";

export const useSurveillanceInfoSettingQuery = (params: GetInfoSettingParams) => {
  return useQuery<SurveillanceInfoSettingResponse, AxiosError>({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO_SETTING.get(params),
    queryFn: async () => {
      try {
        return await surveillanceInfoSettingService.getInfoSetting(params);
      } catch (error) {
        console.warn("API Error, falling back to mock data", error);
        // Cycle through point types based on pointId to allow testing all UIs
        // 0: Cycle, 1: Demand, 2: Analog, 3: Schedule
        const numericId = Number(params.pointId) || 0;
        const mockType = (numericId %
          4) as SurveillanceInfoSettingResponse["surveillancePointType"];

        return {
          pointId: numericId,
          periodGroupId: params.periodGroupId || "50",
          pointName: `Mock Point ${params.pointId} (Type: ${mockType})`,
          startDate: "2026-02-13",
          endDate: "2026-04-13",
          surveillancePointType: mockType,
          pointType: "mock-type",
        };
      }
    },
    enabled: !!params.pointId,
  });
};

export const useSaveInfoSettingMutation = () => {
  return useMutation({
    mutationFn: (payload: any) => surveillanceInfoSettingService.saveInfoSetting(payload),
  });
};
