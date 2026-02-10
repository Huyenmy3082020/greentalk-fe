import { get } from "../axios";

import type {
  ApiResponse,
  DemandQueryParams,
  DemandTimeResponse,
  OldCycleDemandQueryParams,
  OldCycleDemandResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const demandService = {
  /**
   * Get demand infor
   */
  async getDemandInfor(
    demandQueryParams: DemandQueryParams,
  ): Promise<ApiResponse<DemandTimeResponse>> {
    return await get<DemandTimeResponse>(
      API_ENDPOINTS.DEMAND_30_60.GET_DEMAND_INFO,
      demandQueryParams as unknown as Record<string, unknown>,
    );
  },

  /**
   * Get old cycle demand infor
   */
  async getOldCycleDemand(
    demandQueryParams: OldCycleDemandQueryParams,
  ): Promise<ApiResponse<OldCycleDemandResponse>> {
    return await get<OldCycleDemandResponse>(
      API_ENDPOINTS.DEMAND_30_60.GET_OLD_CYCLE_DEMAND,
      demandQueryParams as unknown as Record<string, unknown>,
    );
  },
};
