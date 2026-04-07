export interface DatabaseConstructionHistory {
  uploadTime: string;
  processTime: string;
  processResult: string;
}
export type DatabaseConstructionPageDataResponse = {
  downloadFileName: string;
  downloadFileMakeDate: string;
  uploadFileName: string;
  uploadFileDate: string;
  reflectionHistories: [];
};

export const PROCESS_RESULT = {
  BEFORE_PROCESSING: "BEFORE_PROCESSING",
  PROCESSING: "PROCESSING",
  SUCCESS: "SUCCESS",
  FAILURE: "FAILURE",
  NONE: "NONE",
} as const;

export type ProcessResult = (typeof PROCESS_RESULT)[keyof typeof PROCESS_RESULT];
export const URL_UPLOAD_FILE = "https://api-greentalk.teracom.vn/gt-editor-files/";
