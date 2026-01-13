import { del, get, post } from "../axios";

import type { CyclePatternList, CyclePatternUpsertPayload } from "@/types/cycle-pattern.types";

import { API_ENDPOINTS } from "@/lib/configs";

export const cyclePatternService = {
  /**
   * cycle pattern get list
   */
  async getListCyclePattern(): Promise<CyclePatternList[]> {
    const response = await get<CyclePatternList[]>(API_ENDPOINTS.CYCLE_PATTERN.GET_LIST, {});
    return response.data;
  },
  /**
   * cycle pattern create
   */
  async createCyclePattern(payload: CyclePatternUpsertPayload): Promise<void> {
    const response = await post<void>(API_ENDPOINTS.CYCLE_PATTERN.CREATE, payload);
    return response.data;
  },
  async updateCyclePattern(
    cyclePatternId: string,
    payload: CyclePatternUpsertPayload,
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
