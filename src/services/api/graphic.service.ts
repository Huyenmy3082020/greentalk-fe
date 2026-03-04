import queryString from "query-string";

import type {
  ApiResponse,
  GraphicCreateResponse,
  GraphicGetPointStatusParam,
  GraphicGetPointStatusResponse,
  GraphicListQuery,
  GraphicListResponse,
  GraphicObjectQueryParams,
  GraphicObjectResponse,
} from "@/types";
import type { GraphicTemplateListResponse } from "@/types/graphic-template";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post } from "@/services/axios";

export const graphicService = {
  /**
   * GET graphic layout/config
   */
  async getGraphicObject(filter: GraphicObjectQueryParams): Promise<GraphicObjectResponse> {
    const params = queryString.stringify(filter);
    const response = await get<GraphicObjectResponse>(`${API_ENDPOINTS.GRAPHIC.GET}?${params}`);
    return response.data;
  },
  /**
   * GET graphic point status
   */
  async getGraphicPointStatus(
    params: GraphicGetPointStatusParam,
  ): Promise<GraphicGetPointStatusResponse> {
    const response = await get<GraphicGetPointStatusResponse>(
      `${API_ENDPOINTS.GRAPHIC.GET_POINT_STATUS(params.graphicId, params.graphicObjectId)}`,
    );
    return response.data;
  },

  /**
   * GET graphic list
   */
  async getGraphicList(param?: GraphicListQuery): Promise<GraphicListResponse> {
    const response = await get<GraphicListResponse>(`${API_ENDPOINTS.GRAPHIC.GET_LIST(param)}`);
    return response.data;
  },
  /**
   * create graphic
   */
  async getCreateGraphic(params: GraphicGetPointStatusParam): Promise<GraphicCreateResponse> {
    const response = await get<GraphicCreateResponse>(
      `${API_ENDPOINTS.GRAPHIC.CREATE(params.graphicId, params.graphicObjectId)}`,
    );
    return response.data;
  },
  /**
   * lock Secession
   */
  async lockSecession(payload: GraphicGetPointStatusParam): Promise<any> {
    const response = await post<any>(`${API_ENDPOINTS.GRAPHIC.LOCK_SECESSION}`, payload);
    return response.data;
  },
  /**
   * delete graohic
   */
  async deleteGraphic(ids: number[]): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.GRAPHIC.DELETE, {
      data: {
        listId: ids,
      },
    });
  },
  /**
   * get template graphic
   */
  async getGraphicTemplateList(): Promise<GraphicTemplateListResponse> {
    const response = await get<GraphicTemplateListResponse>(
      `${API_ENDPOINTS.GRAPHIC_TEMPLATE.GET}`,
    );
    return response.data;
  },
  /**
   * delete template graphic
   */
  async deleteGraphicTemplate(ids: number[]): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.GRAPHIC_TEMPLATE.DELETE, {
      data: {
        listId: ids,
      },
    });
  },
};
