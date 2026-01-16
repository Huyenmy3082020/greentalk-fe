import queryString from "query-string";

import { del, get, post } from "../axios";

import type { ApiResponse } from "@/types";
import type {
  CyclePatternEditPayload,
  CyclePatternListResponse,
  CyclePatternRequest,
} from "@/types/cycle-pattern.types";

import { API_ENDPOINTS } from "@/lib/configs";

export const cyclePatternService = {
  /**
   * cycle pattern get list
   */
  async getListCyclePattern(payload?: CyclePatternRequest): Promise<CyclePatternListResponse> {
    const queryParams = payload ? queryString.stringify(payload) : "";
    const response = await get<CyclePatternListResponse>(
      `${API_ENDPOINTS.CYCLE_PATTERN.GET_LIST}?${queryParams}`,
    );
    return response.data;
  },
  /**
   * cycle pattern create
   */
  async createCyclePattern(
    payload: CyclePatternEditPayload,
  ): Promise<ApiResponse<CyclePatternEditPayload>> {
    return await post<CyclePatternEditPayload>(API_ENDPOINTS.CYCLE_PATTERN.CREATE, payload);
  },
  async updateCyclePattern(
    cyclePatternId: number,
    payload: CyclePatternEditPayload,
  ): Promise<void> {
    const response = await post<void>(API_ENDPOINTS.CYCLE_PATTERN.UPDATE(cyclePatternId), payload);
    return response.data;
  },
  /**
   * cycle pattern delete
   */
  async deleteCyclePattern(cyclePatternId: string): Promise<void> {
    const response = await del<void>(API_ENDPOINTS.CYCLE_PATTERN.DELETE(cyclePatternId));
    return response.data;
  },
};
