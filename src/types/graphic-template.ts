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
