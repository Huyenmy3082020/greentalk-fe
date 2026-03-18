import type { ApiListData } from "./api.types";

export type GraphicTemplate = {
  templateId: number;
  templateName: string;
  templateDeletableFlag: string;

  normalImagePath: string;
  alert1ImagePath: string;
  alert2ImagePath: string;
  alert3ImagePath: string;
  alert4ImagePath: string;
  secessionImagePath: string;
  lockImagePath: string;
  faultImagePath: string;
  startupImagePath: string;
  onImagePath: string;
  offImagePath: string;

  width: number;
  height: number;

  registTime: string;
  updateTime: string;
};

export type GraphicTemplateListResponse = ApiListData<GraphicTemplate>;
export interface TemplateDetailResponse {
  templateId: number;
  templateName: string;
  imageWidth: number | null;
  imageHeight: number | null;
  templateDeletableFlag: "0" | "1";

  normalUrl: string | null;
  minorWarningUrl: string | null;
  majorWarningUrl: string | null;
  minorAlarmUrl: string | null;
  majorAlarmUrl: string | null;
  secessionUrl: string | null;
  lockUrl: string | null;
  errorUrl: string | null;
  startUrl: string | null;
  onUrl: string | null;
  offUrl: string | null;

  registTime: string;
  updateTime: string;
}
export type GraphicTemplateRequest = {
  templateId?: string;
  templateName: string;
  imageWidth: string;
  imageHeight: string;

  normalImage?: File;
  minorWarningImage?: File;
  majorWarningImage?: File;
  minorAlarmImage?: File;
  majorAlarmImage?: File;
  secessionImage?: File;
  lockImage?: File;
  errorImage?: File;
  startImage?: File;
  onImage?: File;
  offImage?: File;

  minorWarningUrl?: string;
  majorWarningUrl?: string;
  minorAlarmUrl?: string;
  majorAlarmUrl?: string;
  secessionUrl?: string;
  lockUrl?: string;
  errorUrl?: string;
  startUrl?: string;
  onUrl?: string;
  offUrl?: string;
};
