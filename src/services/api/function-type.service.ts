import queryString from "query-string";

import { get } from "../axios";

import type {
  ApiListData,
  FunctionType,
  FunctionTypeParams,
  FunctionVariables,
  FunctionVariablesParams,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const functionService = {
  async getFunctionTypeList(params: FunctionTypeParams): Promise<FunctionType[]> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<FunctionType[]>(
      `${API_ENDPOINTS.FUNCTION_TYPE.GET_LIST}?${queryParams}`,
    );
    return response.data;
  },
  async getFunctionVariablesList(
    params: FunctionVariablesParams,
  ): Promise<ApiListData<FunctionVariables>> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<ApiListData<FunctionVariables>>(
      `${API_ENDPOINTS.FUNCTION_TYPE.GET_VARIABLES_LIST}?${queryParams}`,
    );
    return response.data;
  },
};
