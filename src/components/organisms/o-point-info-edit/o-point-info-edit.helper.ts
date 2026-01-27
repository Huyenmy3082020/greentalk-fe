import { POINT_SIGNAL_LABEL } from "../../../lib/constants";

import {
  PointInfoDisplayMode,
  PointInfoCategory,
  PointInfoSignal,
  PointInfoStatus,
  PointInfoUnitSource,
  type DeviceData,
  type PointInfoDisplayAreasType,
  type PointInfoDisplayModeType,
  type PointInfoCategoryType,
  type PointInfoSignalType,
  type PointInfoStatusType,
  type PointTypeFields,
  type PointInfoUnitSourceType,
  SoftPointType,
  type PointInfoSoft,
  type PointInfoPlc,
  type PointInfoIeee,
  type PointInfoDevice,
  type PointInfo,
} from "@/types";

/**
 * =============================================================================
 * POINT UTILITIES - Helper functions cho Point Management
 * =============================================================================
 */

/**
 * Build chuỗi 12 bit từ các trường point type riêng lẻ
 *
 * Format: [Di1][Di2][iDi1][iDi2][iDi3][Do][Ai][Ao][AiEnum][AoEnum][Pi][Status]
 *
 * @param fields - Các trường point type từ DeviceData
 * @param status - Display mode status (0, 1, hoặc 2) từ API response
 * @returns Chuỗi 12 ký tự biểu diễn point type và status
 *
 * @example
 * buildPointsTypeBitString({
 *   pointTypeDi1: "0",
 *   pointTypeDi2: "0",
 *   // ... các bit khác = "0"
 *   pointTypeAi: "1",
 *   pointTypePi: "0",
 * }, 1)
 * // Returns: "000000100001" (Ai with Scale mode)
 */
export function buildPointsTypeBitString(fields: PointTypeFields, status: number = 0): string {
  // Validate status và convert sang string
  const validStatus = [0, 1, 2].includes(status) ? String(status) : "0";

  // Build chuỗi theo đúng thứ tự
  return (
    fields.pointTypeDi1 + // bit 0
    fields.pointTypeDi2 + // bit 1
    fields.pointTypeIdi1 + // bit 2
    fields.pointTypeIdi2 + // bit 3
    fields.pointTypeIdi3 + // bit 4
    fields.pointTypeDo + // bit 5
    fields.pointTypeAi + // bit 6
    fields.pointTypeAo + // bit 7
    fields.pointTypeAiEnum + // bit 8
    fields.pointTypeAoEnum + // bit 9
    fields.pointTypePi + // bit 10
    validStatus // bit 11
  );
}

/**
 * Helper function: Lấy pointTypeName bit string từ DeviceData và status array
 *
 * @param deviceData - Device data object
 * @param statusValue - Status value từ status array (0, 1, hoặc 2)
 * @returns Chuỗi 12 bit
 */
export function getPointsTypeBitString(deviceData: DeviceData, statusValue: number): string {
  return buildPointsTypeBitString(
    {
      pointTypeDi1: deviceData.pointTypeDi1,
      pointTypeDi2: deviceData.pointTypeDi2,
      pointTypeIdi1: deviceData.pointTypeIdi1,
      pointTypeIdi2: deviceData.pointTypeIdi2,
      pointTypeIdi3: deviceData.pointTypeIdi3,
      pointTypeDo: deviceData.pointTypeDo,
      pointTypeAi: deviceData.pointTypeAi,
      pointTypeAo: deviceData.pointTypeAo,
      pointTypeAiEnum: deviceData.pointTypeAiEnum,
      pointTypeAoEnum: deviceData.pointTypeAoEnum,
      pointTypePi: deviceData.pointTypePi,
    },
    statusValue,
  );
}

/**
 * Parse pointTypeName bit string để lấy signal type và display mode
 *
 * @param pointsTypeBits - Chuỗi 12 bit (ví dụ: "000000100001")
 * @returns Object chứa signalType, displayMode, và category
 */
export function parsePointsType(pointsTypeBits: string): {
  signalType: PointInfoSignalType | null;
  displayMode: PointInfoDisplayModeType;
  category: PointInfoCategoryType | null;
} {
  if (!pointsTypeBits || pointsTypeBits.length !== 12) {
    return { signalType: null, displayMode: PointInfoDisplayMode.COMMON, category: null };
  }

  // Extract bits
  const bits = pointsTypeBits.split("").map((bit) => bit === "1");
  const status = parseInt(pointsTypeBits[11], 10) as PointInfoDisplayModeType;

  // Determine signal type (lấy bit đầu tiên = "1")
  let signalType: PointInfoSignalType | null = null;
  let category: PointInfoCategoryType | null = null;

  if (bits[0]) {
    signalType = PointInfoSignal.DI1;
    category = PointInfoCategory.DIGITAL;
  } else if (bits[1]) {
    signalType = PointInfoSignal.DI2;
    category = PointInfoCategory.DIGITAL;
  } else if (bits[2]) {
    signalType = PointInfoSignal.IDI1;
    category = PointInfoCategory.INTERRUPT;
  } else if (bits[3]) {
    signalType = PointInfoSignal.IDI2;
    category = PointInfoCategory.INTERRUPT;
  } else if (bits[4]) {
    signalType = PointInfoSignal.IDI3;
    category = PointInfoCategory.INTERRUPT;
  } else if (bits[5]) {
    signalType = PointInfoSignal.DO;
    category = PointInfoCategory.DIGITAL;
  } else if (bits[6]) {
    signalType = PointInfoSignal.AI;
    category = PointInfoCategory.ANALOG;
  } else if (bits[7]) {
    signalType = PointInfoSignal.AO;
    category = PointInfoCategory.OUTPUT;
  } else if (bits[8]) {
    signalType = PointInfoSignal.AI_ENUM;
    category = PointInfoCategory.ENUM;
  } else if (bits[9]) {
    signalType = PointInfoSignal.AO_ENUM;
    category = PointInfoCategory.OUTPUT;
  } else if (bits[10]) {
    signalType = PointInfoSignal.PI;
    category = PointInfoCategory.ANALOG;
  }

  return {
    signalType,
    displayMode: status,
    category,
  };
}

/**
 * =============================================================================
 * DISPLAY LOGIC
 * =============================================================================
 */

/**
 * Xác định các vùng cần hiển thị dựa trên pointTypeName bit string và pointStatusType
 *
 * RULES theo pointStatusType:
 * ----------------------------
 *
 * 1. DEVICE (0):
 *    - devicePointArea: true
 *    - softPointArea: false
 *    - plcPointArea: false
 *    - pointTypeArea: true
 *    - Các vùng khác tùy thuộc vào category và displayMode
 *
 * 2. SOFT (1):
 *    - devicePointArea: false
 *    - softPointArea: true
 *    - plcPointArea: false
 *    - pointTypeArea: false
 *    - commonArea, scaleArea, pulseArea, alertArea: false (ẩn hết)
 *
 * 3. PLC (2) / IEEE (3):
 *    - devicePointArea: false
 *    - softPointArea: false
 *    - plcPointArea: true
 *    - Logic hiển thị tương tự DEVICE nhưng không gọi selectCtValue
 *
 * RULES theo category (cho DEVICE và PLC/IEEE):
 * ---------------------------------------------
 *
 * 1. DIGITAL (Di1, Di2, Do):
 *    - Chỉ hiển thị devicePointArea/plcPointArea
 *    - Ẩn tất cả các vùng khác
 *
 * 2. INTERRUPT (iDi1, iDi2, iDi3):
 *    - Hiển thị devicePointArea/plcPointArea + alertArea
 *    - Ẩn commonArea, scaleArea, pulseArea
 *
 * 3. ANALOG (Ai, Pi):
 *    - Hiển thị devicePointArea/plcPointArea
 *    - Hiển thị MỘT trong: commonArea, scaleArea, pulseArea (dựa vào displayMode)
 *
 * 4. OUTPUT/ENUM (Ao, AoEnum, AiEnum):
 *    - Chỉ hiển thị devicePointArea/plcPointArea
 *    - Ẩn tất cả các vùng khác
 *
 * @param pointsTypeBits - Chuỗi 12 bit từ buildPointsTypeBitString()
 * @param pointStatusType - Loại point status (DEVICE, SOFT, PLC, IEEE)
 * @returns PointInfoDisplayAreasType object
 */
export function getDisplayAreas(
  pointsTypeBits: string | null | undefined,
  pointStatusType: PointInfoStatusType = PointInfoStatus.DEVICE,
): PointInfoDisplayAreasType {
  // Default areas - tất cả hidden trừ devicePointArea
  const defaultAreas: PointInfoDisplayAreasType = {
    devicePointArea: true,
    softPointArea: false,
    plcPointArea: false,
    pointTypeArea: true,
    commonArea: true,
    scaleArea: false,
    pulseArea: false,
    alertArea: false,
    digitalAttributeArea: false,
  };

  // Handle SOFT points - logic hoàn toàn khác
  if (pointStatusType === PointInfoStatus.SOFT) {
    return {
      devicePointArea: false,
      softPointArea: true,
      plcPointArea: false,
      pointTypeArea: false,
      commonArea: false,
      scaleArea: false,
      pulseArea: false,
      alertArea: false,
      digitalAttributeArea: false,
    };
  }

  // Handle PLC/IEEE points
  if (pointStatusType === PointInfoStatus.PLC || pointStatusType === PointInfoStatus.IEEE) {
    const areas: PointInfoDisplayAreasType = {
      devicePointArea: false,
      softPointArea: false,
      plcPointArea: true,
      pointTypeArea: false,
      commonArea: false,
      scaleArea: false,
      pulseArea: false,
      alertArea: false,
      digitalAttributeArea: false,
    };

    // Apply category-based logic cho PLC/IEEE
    if (pointsTypeBits) {
      const { category, displayMode } = parsePointsType(pointsTypeBits);

      if (category === PointInfoCategory.INTERRUPT) {
        areas.alertArea = true;
      } else if (category === PointInfoCategory.ANALOG) {
        switch (displayMode) {
          case PointInfoDisplayMode.COMMON:
            areas.commonArea = true;
            break;
          case PointInfoDisplayMode.SCALE:
            areas.scaleArea = true;
            break;
          case PointInfoDisplayMode.PULSE:
            areas.pulseArea = true;
            break;
          default:
            areas.commonArea = true;
        }
      } else if (category !== PointInfoCategory.DIGITAL) {
        // OUTPUT, ENUM hoặc unknown - show commonArea
        areas.commonArea = true;
      }
    }

    return areas;
  }

  // Handle DEVICE points (default)
  // If no pointsTypeBits, show default areas
  if (!pointsTypeBits) {
    return defaultAreas;
  }

  const { signalType, displayMode, category } = parsePointsType(pointsTypeBits);

  // If can't determine type, show default
  if (!signalType || !category) {
    return defaultAreas;
  }

  // Initialize areas for DEVICE points
  const areas: PointInfoDisplayAreasType = {
    devicePointArea: true,
    softPointArea: false,
    plcPointArea: false,
    pointTypeArea: true,
    commonArea: false,
    scaleArea: false,
    pulseArea: false,
    alertArea: false,
    digitalAttributeArea: false,
  };

  // Apply rules based on category
  switch (category) {
    case PointInfoCategory.DIGITAL:
      // Digital points: only show device info
      break;

    case PointInfoCategory.INTERRUPT:
      // Interrupt points: show alert area for event messages
      areas.alertArea = true;
      break;

    case PointInfoCategory.ANALOG:
      // Analog points: show one of common/scale/pulse based on displayMode
      switch (displayMode) {
        case PointInfoDisplayMode.COMMON:
          areas.commonArea = true;
          break;
        case PointInfoDisplayMode.SCALE:
          areas.scaleArea = true;
          break;
        case PointInfoDisplayMode.PULSE:
          areas.pulseArea = true;
          break;
        default:
          areas.commonArea = true;
      }
      break;

    case PointInfoCategory.OUTPUT:
    case PointInfoCategory.ENUM:
      // Output/Enum points: only show device info
      break;
  }

  return areas;
}

/**
 * =============================================================================
 * API CALL HELPERS
 * =============================================================================
 */

/**
 * Xác định có nên gọi API selectCtValue không
 *
 * Chỉ gọi khi:
 * 1. pointStatusType === DEVICE (0)
 * 2. category === ANALOG (Ai hoặc Pi)
 *
 * @param pointsTypeBits - Chuỗi 12 bit
 * @param pointStatusType - Loại point status
 * @returns boolean
 */
export function shouldFetchCtValue(
  pointsTypeBits: string | null | undefined,
  pointStatusType: PointInfoStatusType = PointInfoStatus.DEVICE,
): boolean {
  // Chỉ gọi cho DEVICE points
  if (pointStatusType !== PointInfoStatus.DEVICE) {
    return false;
  }

  if (!pointsTypeBits) {
    return false;
  }

  const { category } = parsePointsType(pointsTypeBits);

  // Chỉ gọi cho Analog points (Ai, Pi)
  return category === PointInfoCategory.ANALOG;
}

/**
 * Xác định nguồn lấy unitName
 *
 * @param pointsTypeBits - Chuỗi 12 bit
 * @param pointStatusType - Loại point status
 * @returns PointInfoUnitSourceType
 */
export function getUnitNameSource(
  pointsTypeBits: string | null | undefined,
  pointStatusType: PointInfoStatusType = PointInfoStatus.DEVICE,
): PointInfoUnitSourceType {
  // SOFT points: lấy từ form (softUnit select)
  if (pointStatusType === PointInfoStatus.SOFT) {
    return PointInfoUnitSource.FORM;
  }

  // PLC/IEEE points: lấy từ form (input#unitName)
  if (pointStatusType === PointInfoStatus.PLC || pointStatusType === PointInfoStatus.IEEE) {
    return PointInfoUnitSource.FORM;
  }

  // DEVICE points
  if (!pointsTypeBits) {
    return PointInfoUnitSource.NONE;
  }

  const { category } = parsePointsType(pointsTypeBits);

  // Chỉ Analog points mới có unit
  if (category !== PointInfoCategory.ANALOG) {
    return PointInfoUnitSource.NONE;
  }

  // COMMON mode: unit từ _unitName div (API selectCtValue)
  // SCALE/PULSE mode: unit từ scaleUnit/pulseUnit select (nhưng vẫn fetch từ API để set default)
  return PointInfoUnitSource.API;
}

/**
 * =============================================================================
 * VALIDATION HELPERS
 * =============================================================================
 */

/**
 * Check if point type requires unit selection (dropdown)
 *
 * Unit selection chỉ cần khi:
 * - Analog points (Ai, Pi)
 * - PointInfoDisplayMode là SCALE hoặc PULSE
 */
export function requiresUnitSelection(
  pointsTypeBits: string | null | undefined,
  pointStatusType: PointInfoStatusType = PointInfoStatus.DEVICE,
): boolean {
  if (!pointsTypeBits) return false;

  // SOFT points có softUnit select riêng
  if (pointStatusType === PointInfoStatus.SOFT) {
    return true;
  }

  const { category, displayMode } = parsePointsType(pointsTypeBits);

  return (
    category === PointInfoCategory.ANALOG &&
    (displayMode === PointInfoDisplayMode.SCALE || displayMode === PointInfoDisplayMode.PULSE)
  );
}

/**
 * Check if point type requires displaying unit (read-only badge)
 *
 * Unit display cho COMMON mode - không cần chọn, chỉ hiển thị
 */
export function requiresUnitDisplay(
  pointsTypeBits: string | null | undefined,
  pointStatusType: PointInfoStatusType = PointInfoStatus.DEVICE,
): boolean {
  if (!pointsTypeBits) return false;

  // SOFT points không hiển thị unit badge
  if (pointStatusType === PointInfoStatus.SOFT) {
    return false;
  }

  const { category, displayMode } = parsePointsType(pointsTypeBits);

  return category === PointInfoCategory.ANALOG && displayMode === PointInfoDisplayMode.COMMON;
}

/**
 * Check if point type requires integer/decimal number input
 */
export function requiresSignificantDigits(
  pointsTypeBits: string | null | undefined,
  pointStatusType: PointInfoStatusType = PointInfoStatus.DEVICE,
): boolean {
  if (!pointsTypeBits) return false;

  // SOFT points không có significant digits
  if (pointStatusType === PointInfoStatus.SOFT) {
    return false;
  }

  const areas = getDisplayAreas(pointsTypeBits, pointStatusType);
  return areas.commonArea || areas.scaleArea || areas.pulseArea;
}

/**
 * Get số lượng alert messages cần thiết
 *
 * Rules:
 * - Nếu iDi1, iDi2, iDi3 đều active (bits 2,3,4 = 1) → 3 messages
 * - Nếu iDi1, iDi2 active (bits 2,3 = 1) → 2 messages
 * - Nếu chỉ 1 iDi active → 1 message
 */
export function getAlertMessageCount(pointsTypeBits: string | null | undefined): number {
  if (!pointsTypeBits || pointsTypeBits.length !== 12) return 0;

  const iDi1 = pointsTypeBits[2] === "1";
  const iDi2 = pointsTypeBits[3] === "1";
  const iDi3 = pointsTypeBits[4] === "1";

  if (iDi1 && iDi2 && iDi3) return 3;
  if (iDi1 && iDi2) return 2;
  if (iDi1 || iDi2 || iDi3) return 1;

  return 0;
}

/**
 * Get human-readable point type label từ chuỗi bit
 */
export function getPointTypeLabel(
  pointsTypeBits: string | null | undefined,
  displayName?: string,
): string {
  // Ưu tiên dùng tên từ API nếu có
  if (displayName) {
    return displayName;
  }

  if (!pointsTypeBits) return "";

  const { signalType } = parsePointsType(pointsTypeBits);

  return signalType ? POINT_SIGNAL_LABEL[signalType] : "";
}

export const getDefaultDeivcePoint = (): Partial<PointInfoDevice> => ({
  pointStatusType: PointInfoStatus.DEVICE,
  deviceId: undefined,
  deviceInfoId: undefined,
  deviceMakerName: "",
  deviceProductName: "",
  deviceDataId: undefined,
  pointTypeName: "",
  pointsTypeBits: undefined,
  pointType: undefined,
  pointName: "",
  pointStatus: 0,
  unitName: "",
  unitId: null,
  pointSignificantDigits: null,
  deviceIntegerNumber: "0",
  deviceDecimalNumber: "0",
});

export const getDefaultSoftPoint = (): Partial<PointInfoSoft> => ({
  pointStatusType: PointInfoStatus.SOFT,
  pointName: "",
  pointStatus: 0,
  dataTypeNumber: 0,
  pointType: SoftPointType.AI,
  softIntegerNumber: "6",
  softDecimalNumber: "4",
  functionType: null,
  calcInterval: 60,
  calcPoints: [
    {
      pointId: null,
      sign: "1",
      coefficient: "0",
    },
  ],
  calcPoint: [],
  sign: [],
  coefficient: [],
  unitId: null,
  unitName: "",
  functionVariableCount: -1,
  functionVariableNumber: -1,
  functionVariables: [],
  samplingFlag: "0",
  startingMinute: "0",
  startingSecond: "0",
});

export const getDefaultPlcPoint = (): Partial<PointInfoPlc> => ({
  pointStatusType: PointInfoStatus.PLC,
});

export const getDefaultIeeePoint = (): Partial<PointInfoIeee> => ({
  pointStatusType: PointInfoStatus.IEEE,
});

export const getDefaultPoinInfo = (pointStatusType: PointInfoStatusType): Partial<PointInfo> => {
  const data: Record<PointInfoStatusType, Partial<PointInfo>> = {
    [PointInfoStatus.DEVICE]: {
      pointStatusType: PointInfoStatus.DEVICE,
      deviceId: undefined,
      deviceInfoId: undefined,
      deviceMakerName: "",
      deviceProductName: "",
      deviceDataId: undefined,
      pointTypeName: "",
      pointsTypeBits: undefined,
      pointType: undefined,
      pointName: "",
      pointStatus: 0,
      unitName: "",
      unitId: null,
      pointSignificantDigits: null,
      deviceIntegerNumber: "0",
      deviceDecimalNumber: "0",
    },
    [PointInfoStatus.SOFT]: {
      pointStatusType: PointInfoStatus.SOFT,
      pointName: "",
      pointStatus: 0,
      dataTypeNumber: 0,
      pointType: SoftPointType.AI,
      softIntegerNumber: "6",
      softDecimalNumber: "4",
      functionType: null,
      calcInterval: 60,
      calcPoints: [
        {
          pointId: null,
          sign: "1",
          coefficient: "0",
        },
      ],
      calcPoint: [],
      sign: [],
      coefficient: [],
      unitId: null,
      unitName: "",
      functionVariableCount: -1,
      functionVariableNumber: -1,
      functionVariables: [],
      samplingFlag: "0",
      startingMinute: "0",
      startingSecond: "0",
    },
    [PointInfoStatus.PLC]: {
      pointStatusType: PointInfoStatus.PLC,
    },
    [PointInfoStatus.IEEE]: {
      pointStatusType: PointInfoStatus.IEEE,
    },
  };

  return data[pointStatusType];
};

/**
 * Transform point info create
 * @param pointInfo - Point info
 * @returns Point info
 */
export const transformPointInfoCreate = (pointInfo: PointInfo): PointInfo => {
  if (pointInfo.pointStatusType === PointInfoStatus.SOFT) {
    const data = pointInfo as PointInfoSoft;
    data?.calcPoints?.forEach((calcPoint, index) => {
      data.sign[index] = (calcPoint.sign ?? "1") as "1" | "-1";
      data.coefficient[index] = String(calcPoint.coefficient ?? "0");
      data.calcPoint[index] = calcPoint.pointId ?? "";
    });
    return data;
  }
  return pointInfo;
};

/**
 * Transform point info detail
 * @param pointInfo - Point info
 * @returns Point info
 */
export const transformPointInfoDetail = (pointInfo?: PointInfo): PointInfo | undefined => {
  if (!pointInfo) return undefined;

  if (pointInfo.pointStatusType === PointInfoStatus.DEVICE) {
    const data: PointInfoDevice = {
      ...getDefaultPoinInfo(pointInfo.pointStatusType),
      ...pointInfo,
    };
    return data;
  }

  if (pointInfo.pointStatusType === PointInfoStatus.SOFT) {
    const data: PointInfoSoft = {
      ...getDefaultPoinInfo(pointInfo.pointStatusType),
      ...pointInfo,
    };

    const calcPoints = data.calcPoint?.map((point, index) => ({
      pointId: point ?? null,
      sign: data.sign?.[index] === "-1" ? "-1" : ("1" as "1" | "-1"),
      coefficient: data.coefficient?.[index] ?? "0",
    }));

    const functionVariables = calcPoints?.map((calcPoint) => ({
      functionVariableValue: Number(calcPoint?.pointId),
    }));

    return {
      ...data,
      calcPoints,
      functionVariables,
    };
  }

  return pointInfo;
};
