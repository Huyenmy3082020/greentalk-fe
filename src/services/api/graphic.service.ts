import queryString from "query-string";

import type {
  ApiResponse,
  GraphicCreateResponse,
  GraphicDeleteItemRequest,
  GraphicGetPointStatusParam,
  GraphicGetPointStatusResponse,
  GraphicLinkMasterParam,
  GraphicLinkMasterResponse,
  GraphicListGraphResponse,
  GraphicListQuery,
  GraphicListResponse,
  GraphicObjectList,
  GraphicObjectQueryParams,
  GraphicObjectResponse,
  GraphicPointListResponse,
  GraphicRegisterRequest,
  GraphicSaveObjectRequest,
  GraphicSavePointIndexRequest,
  GraphicSaveRequest,
  GraphicUpdateStackOrder,
  PointGraphResponse,
} from "@/types";
import type {
  GraphicTemplateListResponse,
  GraphicTemplateRequest,
  TemplateDetailResponse,
} from "@/types/graphic-template";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post, put } from "@/services/axios";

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
  async lockSecession(payload: GraphicGetPointStatusParam): Promise<ApiResponse<void>> {
    return await post<void>(`${API_ENDPOINTS.GRAPHIC.LOCK_SECESSION}`, payload);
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
  /**
   * register graphic
   */
  async registerGraphic(payload: GraphicRegisterRequest): Promise<GraphicObjectList> {
    const res = await post<GraphicObjectList>(API_ENDPOINTS.GRAPHIC.SAVE_GRAPHIC, {
      graphicName: payload.graphicName,
      graphicId: payload?.graphicId,
      sortNo: payload?.sortNo,
      displayFlg: payload?.displayFlg,
    });
    return res.data;
  },
  /**
   * graphic point list
   */
  async getGraphicPointList(): Promise<GraphicPointListResponse> {
    const response = await get<GraphicPointListResponse>(
      `${API_ENDPOINTS.GRAPHIC.GET_GRAPHIC_LIST}`,
    );
    return response.data;
  },
  /**
   * save index point
   */
  async saveIndexPoint(payload: GraphicSavePointIndexRequest): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.GRAPHIC.SAVE_INEX_POINT, {
      graphicId: payload.graphicId,
      graphicObjectId: payload.graphicObjectId,
      xpoint: payload.xpoint,
      ypoint: payload.ypoint,
    });
  },
  /**
   * delete item graphic
   */
  async deleteGraphicItem(payload: GraphicDeleteItemRequest): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.GRAPHIC.DELETE_ITEM_POINT, {
      data: {
        graphicId: payload.graphicId,
        graphicObjectId: payload.graphicObjectId,
      },
    });
  },
  /**
   * update stack order  item graphic
   */
  async updateStackOrder(payload: GraphicUpdateStackOrder): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.GRAPHIC.UPDATE_STACK_ORDER, {
      graphicId: payload.graphicId,
      graphicObjectId: payload.graphicObjectId,
      bring: payload.bring,
    });
  },
  /**
   * save  graphic
   */
  async saveGraphic(payload: GraphicSaveRequest): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.GRAPHIC.SAVE_GRAPHIC, { displayFlg: payload.displayFlg });
  },
  /**
   * save  graphic
   */
  async saveGraphicObject(payload: GraphicSaveObjectRequest): Promise<ApiResponse<void>> {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (value instanceof File) {
        formData.append("file", value);
      } else {
        formData.append(key, String(value));
      }
    });

    return post(API_ENDPOINTS.GRAPHIC.SAVE_GRAPHIC_OBJECT, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
  /**
   * GET graphic link master
   */
  async getGraphicLinkMaster(filter: GraphicLinkMasterParam): Promise<GraphicLinkMasterResponse> {
    const params = queryString.stringify(filter);
    const response = await get<GraphicLinkMasterResponse>(
      `${API_ENDPOINTS.GRAPHIC.LINK_MASTER}?${params}`,
    );
    return response.data;
  },
  /**
   * GET graphic list
   */
  async getListGraph(): Promise<GraphicListGraphResponse> {
    const response = await get<GraphicListGraphResponse>(`${API_ENDPOINTS.GRAPHIC.LIST_GRAPH}`);
    return response.data;
  },

  /**
   * GET point graph
   */
  async getListPointGraph(graphId: number): Promise<PointGraphResponse> {
    const response = await get<PointGraphResponse>(`${API_ENDPOINTS.GRAPHIC.POINT_GRAPH(graphId)}`);
    return response.data;
  },

  /**
   * GET point graph
   */
  async getListPointUnitGraph(graphId: number, pointId: number): Promise<PointGraphResponse> {
    const response = await get<PointGraphResponse>(
      `${API_ENDPOINTS.GRAPHIC.POINT_GRAPH_UNIT(graphId, pointId)}`,
    );
    return response.data;
  },
  async getTemplateDetail(temPlateId: string): Promise<TemplateDetailResponse> {
    const response = await get<TemplateDetailResponse>(
      `${API_ENDPOINTS.GRAPHIC.GET_TEMPLATE_DETAIL(temPlateId)}`,
    );
    return response.data;
  },

  async createTemplate(
    params: GraphicTemplateRequest,
  ): Promise<ApiResponse<TemplateDetailResponse>> {
    const formData = new FormData();

    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, value);
      }
    });

    return await post<TemplateDetailResponse>(API_ENDPOINTS.GRAPHIC.CREATE_TEMPLATE, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  async updateTemplate(
    params: GraphicTemplateRequest,
  ): Promise<ApiResponse<TemplateDetailResponse>> {
    const formData = new FormData();

    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, value);
      }
    });

    return await put<TemplateDetailResponse>(API_ENDPOINTS.GRAPHIC.UPDATE_TEMPLATE, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};
