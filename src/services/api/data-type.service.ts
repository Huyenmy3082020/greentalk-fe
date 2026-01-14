import { get } from "../axios";

import type { DataType } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const dataTypeService = {
  /**
   * Get data type list
   */
  async getDataTypeList(): Promise<DataType[]> {
    const response = await get<DataType[]>(API_ENDPOINTS.DATA_TYPE.GET_LIST);
    return response.data;
  },
};
