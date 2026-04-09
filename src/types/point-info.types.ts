import type { ApiListData } from "./api.types";
import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type {
  pointInfoEditSchema,
  pointStatusType0Schema,
  pointStatusType1Schema,
  pointStatusType2Schema,
  pointStatusType3Schema,
} from "@/components/organisms/o-point-info-edit/o-point-info-edit.schema";
import type z from "zod";

export const PointInfoEditMode = {
  CREATE: "CREATE",
  EDIT: "EDIT",
} as const;
export type PointInfoEditModeType = (typeof PointInfoEditMode)[keyof typeof PointInfoEditMode];
/**
 * Point Status Types - Loại nguồn dữ liệu của point
 */
export const PointInfoStatus = {
  DEVICE: 0, // Device point - dữ liệu từ thiết bị vật lý
  SOFT: 1, // Soft point - dữ liệu tính toán từ các point khác
  PLC: 2, // PLC point - dữ liệu từ PLC
  IEEE: 3, // IEEE point - dữ liệu theo chuẩn IEEE
} as const;

export type PointInfoStatusType = (typeof PointInfoStatus)[keyof typeof PointInfoStatus];

/**
 * Point Categories
 */
export const PointInfoCategory = {
  DIGITAL: "DIGITAL", // Di1, Di2, Do
  INTERRUPT: "INTERRUPT", // iDi1, iDi2, iDi3
  ANALOG: "ANALOG", // Ai, Pi
  OUTPUT: "OUTPUT", // Ao, AoEnum
  ENUM: "ENUM", // AiEnum
} as const;
export type PointInfoCategoryType = (typeof PointInfoCategory)[keyof typeof PointInfoCategory];

/**
 * Point Signal Types
 */
export const PointInfoSignal = {
  DI1: 1, // Digital Input 1
  DI2: 2, // Digital Input 2
  IDI1: 3, // Interrupt Digital Input 1
  IDI2: 4, // Interrupt Digital Input 2
  IDI3: 5, // Interrupt Digital Input 3
  DO: 6, // Digital Output
  AI: 7, // Analog Input
  AO: 8, // Analog Output
  AI_ENUM: 9, // Analog Input Enum
  AO_ENUM: 10, // Analog Output Enum
  PI: 11, // Pulse Input
} as const;

export const PointInfoSignalLabel: Record<PointInfoSignalType, string> = {
  [PointInfoSignal.DI1]: "Di1",
  [PointInfoSignal.DI2]: "Di2",
  [PointInfoSignal.IDI1]: "iDi1",
  [PointInfoSignal.IDI2]: "iDi2",
  [PointInfoSignal.IDI3]: "iDi3",
  [PointInfoSignal.DO]: "Do",
  [PointInfoSignal.AI]: "Ai",
  [PointInfoSignal.AO]: "Ao",
  [PointInfoSignal.AI_ENUM]: "Ai Enum",
  [PointInfoSignal.AO_ENUM]: "Ao Enum",
  [PointInfoSignal.PI]: "Pi",
};

export type PointInfoSignalType = (typeof PointInfoSignal)[keyof typeof PointInfoSignal];

export const FunctionVariableCountDynamic = -1;

/**
 * Display Modes for Analog/Pulse Points (Status bit)
 */
export const PointInfoDisplayMode = {
  COMMON: 0, // Hiển thị vùng Common
  SCALE: 1, // Hiển thị vùng Scale
  PULSE: 2, // Hiển thị vùng Pulse
} as const;
export type PointInfoDisplayModeType =
  (typeof PointInfoDisplayMode)[keyof typeof PointInfoDisplayMode];

/**
 * Unit Name Source - Nguồn lấy unitName
 */
export const PointInfoUnitSource = {
  API: "API", // Lấy từ API selectCtValue
  FORM: "FORM", // Lấy từ form data (input#unitName)
  NONE: "NONE", // Không hiển thị unit
} as const;

export type PointInfoUnitSourceType =
  (typeof PointInfoUnitSource)[keyof typeof PointInfoUnitSource];

export const PoinInfoSign = {
  ADD: "1",
  SUB: "-1",
} as const;

export const PoinInfoSignLabel = {
  [PoinInfoSign.ADD]: "+",
  [PoinInfoSign.SUB]: "-",
} as const;

export const PoinInfoSignOption: ASelectOption[] = [
  {
    value: PoinInfoSign.ADD,
    label: PoinInfoSignLabel[PoinInfoSign.ADD],
  },
  {
    value: PoinInfoSign.SUB,
    label: PoinInfoSignLabel[PoinInfoSign.SUB],
  },
] as const;

export interface PointInfoDisplayAreasType {
  // Vùng chọn device (device select, maker, product) - cho Device points
  devicePointArea: boolean;
  // Vùng chọn soft point (data type, function type) - cho Soft points
  softPointArea: boolean;
  // Vùng chọn PLC point - cho PLC points
  plcPointArea: boolean;
  // Vùng hiển thị point type (badge hiển thị loại point)
  pointTypeArea: boolean;
  // Vùng hiển thị cài đặt chung (integer/decimal numbers)
  commonArea: boolean;
  // Vùng hiển thị cài đặt scale (scale integer/decimal, scale unit)
  scaleArea: boolean;
  // Vùng hiển thị cài đặt pulse (pulse integer/decimal, pulse unit, pulse max)
  pulseArea: boolean;
  // Vùng hiển thị cảnh báo (alert/event messages) - cho Interrupt points
  alertArea: boolean;
  // Vùng hiển thị thuộc tính digital (nếu có)
  digitalAttributeArea: boolean;
}

export interface PointInfoProperties {
  pointId: number;
  pointTypeDi1: string;
  pointTypeDi2: string;
  pointTypeIdi1: string;
  pointTypeIdi2: string;
  pointTypeIdi3: string;
  pointTypeDo: string;
  pointTypeAi: string;
  pointTypeAo: string;
  pointTypeAiEnum: string;
  pointTypeAoEnum: string;
  pointTypePi: string;
  pointName: string;
  pointDummy: string;
  dataTypeNumber: number;
  registTime: string;
  updateTime: string;
}

export interface PointInfoPropertiesQueryParams {
  dataTypeNumber: number;
}

export interface PointTypeFields {
  pointTypeDi1: string; // "0" | "1"
  pointTypeDi2: string; // "0" | "1"
  pointTypeIdi1: string; // "0" | "1"
  pointTypeIdi2: string; // "0" | "1"
  pointTypeIdi3: string; // "0" | "1"
  pointTypeDo: string; // "0" | "1"
  pointTypeAi: string; // "0" | "1"
  pointTypeAo: string; // "0" | "1"
  pointTypeAiEnum: string; // "0" | "1"
  pointTypeAoEnum: string; // "0" | "1"
  pointTypePi: string; // "0" | "1"
}

export type PointInfoListStatistics = {
  lastUpdate: string;
  pointLength: number;
  demandPointLength: number;
  devicePointLength: number;
  softPointLength: number;
};

export type PointInfoListResponse = ApiListData<PointInfo, PointInfoListStatistics>;

export type PointInfoListRequest = {
  keyword: string;
  groupId: string;
  typeList: number[];
  unitIds: number[];
};

export type PointInfo = z.infer<ReturnType<typeof pointInfoEditSchema>>;
export type PointInfoDevice = z.infer<ReturnType<typeof pointStatusType0Schema>>;
export type PointInfoSoft = z.infer<ReturnType<typeof pointStatusType1Schema>>;
export type PointInfoPlc = z.infer<ReturnType<typeof pointStatusType2Schema>>;
export type PointInfoIeee = z.infer<ReturnType<typeof pointStatusType3Schema>>;

export const SoftPointType = {
  AI: 0,
  PI: 1,
} as const;

export const SoftPointTypeLabel = {
  [SoftPointType.AI]: "Ai",
  [SoftPointType.PI]: "Pi",
} as const;

export const SoftPointTypeOptions: ASelectOption[] = [
  {
    value: String(SoftPointType.AI),
    label: SoftPointTypeLabel[SoftPointType.AI],
  },
  {
    value: String(SoftPointType.PI),
    label: SoftPointTypeLabel[SoftPointType.PI],
  },
] as const;

export type SoftPointTypeType = (typeof SoftPointType)[keyof typeof SoftPointType];
