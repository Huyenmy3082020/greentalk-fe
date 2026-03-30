import {
  PointStatePCSValue,
  TabBadgeValue,
  type NormalizedPoint,
  type PcsNormalizedData,
  type PcsRawValue,
  type PcsStatusMap,
  type PointStatePCSType,
  type TabBadgeType,
  type TabItem,
} from "@/types";

export function normalizePoint(raw: TabItem): NormalizedPoint {
  const record = raw as unknown as Record<string, string | null>;
  const bitErrorNames = Array.from({ length: 16 }, (_, i) => record[`bitErrorName${i}`] ?? null);
  const bitErrorFlgs = Array.from({ length: 16 }, (_, i) => record[`bitErrorFlg${i}`] ?? null);
  return {
    pointId: raw.pointId, // nullable
    deviceDataId: raw.deviceDataId, // KEY để lookup pcsStatus
    pointName: raw.pointName,
    bitErrorNames,
    bitErrorFlgs,
  };
}

/**
 * Normalize toàn bộ pcsData từ API.
 */
export function normalizePcsData(rawPcsData: Record<string, TabItem[]>): PcsNormalizedData {
  const result: PcsNormalizedData = {};
  for (const [tab, rows] of Object.entries(rawPcsData)) {
    result[tab] = rows.map(normalizePoint);
  }
  return result;
}

export function parseBits(rawValue: PcsRawValue): string[] | null {
  if (rawValue === undefined || rawValue === null) return null;
  const num = Math.floor(parseFloat(String(rawValue)));
  if (!isFinite(num)) return null;
  const uint16 = ((num % 65536) + 65536) % 65536;
  return uint16.toString(2).padStart(16, "0").split("").reverse(); // [bit0..bit15]
}

/*
  Kiểm tra xem rawValue có phải lỗi giao tiếp không.
 */
export function isCommError(rawValue: PcsRawValue): boolean {
  if (rawValue === undefined || rawValue === null) return false;
  return !isFinite(parseFloat(String(rawValue)));
}

/**
 Chuyển rawValue → chuỗi HEX 4 
 */
export function toHex4(rawValue: PcsRawValue): string {
  const num = Math.floor(parseFloat(String(rawValue)));
  if (!isFinite(num)) return "----";
  const uint16 = ((num % 65536) + 65536) % 65536;
  return uint16.toString(16).toUpperCase().padStart(4, "0");
}

export function getPointRawValue(point: NormalizedPoint, statusMap: PcsStatusMap): PcsRawValue {
  if (!point.pointId) return undefined;
  const pointKey = String(point.pointId);
  if (pointKey && pointKey in statusMap) return statusMap[pointKey];
  return statusMap[String(point.deviceDataId)];
}

/**
 * Tính trạng thái của 1 point dựa vào statusMap.
 */
export function getPointState(point: NormalizedPoint, statusMap: PcsStatusMap): PointStatePCSType {
  const raw = getPointRawValue(point, statusMap);
  if (raw === undefined) return PointStatePCSValue.IDLE;
  if (isCommError(raw)) return PointStatePCSValue.COMM_ERROR;
  const bits = parseBits(raw);
  if (!bits) return PointStatePCSValue.IDLE;
  const hasAlert = bits.some(
    (b, i) => b === "1" && point.bitErrorFlgs[i] === "1" && !!point.bitErrorNames[i],
  );
  return hasAlert ? PointStatePCSValue.ALERT : PointStatePCSValue.OK;
}

/**
 * Tính badge cảnh báo của 1 tab từ toàn bộ points trong tab.
 */
export function getTabBadge(points: NormalizedPoint[], statusMap: PcsStatusMap): TabBadgeType {
  let hasAlert = false;
  for (const p of points) {
    const state = getPointState(p, statusMap);
    if (state === PointStatePCSValue.COMM_ERROR) return TabBadgeValue.ERROR;
    if (state === PointStatePCSValue.ALERT) hasAlert = true;
  }
  return hasAlert ? TabBadgeValue.ALERT : null;
}
export const parseJP = (text: string) => {
  const match = text.match(/パワコン(\d+)\s*ステータス(\d+)/);

  return {
    pcs: match ? Number(match[1]) : null,
    status: match ? Number(match[2]) : null,
  };
};

export const colorPCSStatus = {
  alert: {
    background: "bg-[#f59e0b]",
    text: "text-[#f59e0b]",
    border: "border-[#f59e0b]",
  },
  error: {
    background: "bg-alarm-4",
    text: "text-alarm-4",
    border: "border-alarm-4",
  },
  normal: {
    background: "bg-gray-400",
    text: "",
  },
  blue: {
    background: "bg-[#93c5fd]",
    text: "",
  },
};
