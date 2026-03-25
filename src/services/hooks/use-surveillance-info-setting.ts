import { useMutation, useQuery } from "@tanstack/react-query";
import { type AxiosError } from "axios";

import type {
  GetInfoSettingParams,
  SurveillanceInfoSettingRequestBody,
  SurveillanceInfoSettingResponse,
} from "@/types";
import type { ApiResponse } from "@/types/api.types";
import type { AppError } from "@/types/error.types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { surveillanceInfoSettingService } from "@/services/api/surveillance-info-setting.service";

export const useSurveillanceInfoSettingQuery = (params: GetInfoSettingParams) => {
  const apiParams = { ...params, type: params.suType ?? params.type };
  return useQuery<SurveillanceInfoSettingResponse, AxiosError>({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO_SETTING.get(apiParams),
    queryFn: async () => {
      try {
        // throw new Error("Test Mock Data");
        return await surveillanceInfoSettingService.getInfoSetting(apiParams);
      } catch (error) {
        console.warn("API Error, falling back to mock data", error);
        // 0: Cycle, 1: Demand, 2: Analog, 3: Schedule
        const numericId = Number(params.pointId) || 0;
        const mockType = (numericId %
          4) as SurveillanceInfoSettingResponse["surveillancePointType"];

        return {
          pointId: numericId,
          pointType: "mock-type",
          surveillancePointType: mockType,
          startDate: "2026-02-13",
          startMm: "02",
          startDd: "13",
          endDate: "2026-04-13",
          endMm: "04",
          endDd: "13",
          year: "2026",
          periodGroupId: params.periodGroupId?.toString() || "50",
          periodGroupName: "Mock Group",
          periodId: "1",
          cycle: "1",
          mask: "0",
          demandValueUnitId: "1",
          demandAi: "0",
          periodSurveillanceType: "1",
          type: "1",
          workWeek: ["1", "2", "3", "4", "5"],
          unworkWeek: ["0", "6"],
          workScheduleCheck: ["1"],
          unworkScheduleCheck: ["0"],
          demandMessageNoteLevelLight: "Light Note",
          demandMessageNoteLevelHeavy: "Heavy Note",
          demandMessageAlertLevelLight: "Light Alert",
          demandMessageAlertLevelHeavy: "Heavy Alert",
          analogMessageAlertUpper: "Upper Alert",
          analogMessageAlertLower: "Lower Alert",
          messageMaxLength: "100",
          averageCalculationId: "1",
          wordingValueUnit: "kWh",
          wordingSelectAoEnumList: [
            { id: 1, selectValue: "1", selectName: "Enum 1", selected: "0" },
          ],
          wordingSelectCyclePatternList: [
            {
              id: 1,
              selectValue: ["1,10,-,-,-,", "2,20,-,-,-,"],
              selectName: "サイクルパターン1",
              selected: null,
            },
            {
              id: 2,
              selectValue: ["1,30,-,-,-,", "2,15,-,-,-,", "3,15,-,-,-,"],
              selectName: "super user test",
              selected: null,
            },
          ],
          wordingPageTitlePointName: `Mock Point ${params.pointId} (Type: ${mockType})`,
          workScheduleList: [],
          unworkScheduleList: [],
        };
      }
    },
    enabled: !!params.pointId,
  });
};

export const useSurveillanceInfoSettingMutations = () => {
  const saveMutation = useMutation({
    mutationFn: async (payload: SurveillanceInfoSettingRequestBody) => {
      const res = await surveillanceInfoSettingService.saveInfoSetting(payload);
      return res as unknown as ApiResponse<string>;
    },
    onSuccess: async (data: ApiResponse<string>) => {
      notification.success(data?.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    saveInfoSettingMutation: saveMutation.mutateAsync,
    isSaveInfoSetting: saveMutation.isPending,
  };
};
