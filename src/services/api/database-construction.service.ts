import { get, post } from "../axios";

import type { DatabaseConstructionHistory } from "@/types";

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
  async createFile(): Promise<Blob> {
    const response = await post<Blob>(API_ENDPOINTS.DATABASE_CONSTRUCTION.CREATE_FILE, undefined, {
      responseType: "blob",
    });
    return response.data;
  },

  /**
   * Description: Upload a database construction file.
   * @param file - The file to upload
   * @returns Server response message
   */
  async uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await post<string>(API_ENDPOINTS.DATABASE_CONSTRUCTION.UPLOAD_FILE, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  /**
   * Description: Trigger database update (refresh) action.
   * @returns Server response message
   */
  async update(): Promise<string> {
    const response = await post<string>(API_ENDPOINTS.DATABASE_CONSTRUCTION.UPDATE);
    return response.data;
  },
};
