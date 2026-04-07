import { get, post } from "../axios";

import type {
  ApiResponse,
  DatabaseConstructionHistory,
  DatabaseConstructionPageDataResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const databaseConstructionService = {
  /**
   * Description: Fetch database construction file reflection history.
   * @returns List of history records
   */
  async getHistory(): Promise<DatabaseConstructionHistory[]> {
    const response = await get<DatabaseConstructionHistory[]>(
      API_ENDPOINTS.DATABASE_CONSTRUCTION.GET_HISTORY,
    );
    return response.data;
  },

  /**
   * Description: Create (download) a database construction file.
   * @returns Blob of the generated file
   */
  async createFile(): Promise<ApiResponse<void>> {
    return post<void>(API_ENDPOINTS.DATABASE_CONSTRUCTION.CREATE_FILE);
  },

  /**
   * Description: Upload a database construction file.
   * @param file - The file to upload
   * @returns Server response message
   */
  async uploadFile(file: File): Promise<ApiResponse<void>> {
    const formData = new FormData();
    formData.append("uploadFile", file);
    return await post<void>(API_ENDPOINTS.DATABASE_CONSTRUCTION.UPLOAD_FILE, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * Description: Trigger database update (refresh) action.
   * @returns Server response message
   */
  async pageData(): Promise<DatabaseConstructionPageDataResponse> {
    const response = await get<DatabaseConstructionPageDataResponse>(
      API_ENDPOINTS.DATABASE_CONSTRUCTION.GET_PAGE_DATA,
    );
    return response.data;
  },
  /**
   * Description: Trigger database update (refresh) action.
   * @returns Server response message
   */
  async reflect(): Promise<ApiResponse<void>> {
    return post<void>(API_ENDPOINTS.DATABASE_CONSTRUCTION.REFLECT);
  },
  /**
   * Description: Trigger database update (refresh) action.
   * @returns Server response message
   */
  async delete(): Promise<ApiResponse<void>> {
    return post<void>(API_ENDPOINTS.DATABASE_CONSTRUCTION.DELETE);
  },
  /**
   * Description: Trigger database update (refresh) action.
   * @returns Server response message
   */ async download(): Promise<string> {
    const response = await post<string>(API_ENDPOINTS.DATABASE_CONSTRUCTION.DOWNLOAD);
    return response.data;
  },
};
