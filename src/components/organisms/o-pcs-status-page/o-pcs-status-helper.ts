import type {
  NormalizedPoint,
  PcsNormalizedData,
  PcsRawValue,
  PcsStatusMap,
  TabItem,
} from "@/types";

// ── Data Transform ───────────────────────────────────────────

/**
 * Chuẩn hóa 1 point từ API (flat fields) → object có arrays.
 * API trả về: bitErrorName0..15, bitErrorFlg0..15 (flat)
 * Sau normalize: bitErrorNames[i] / bitErrorFlgs[i] (index = bit number)
 * index 0 = bit0 (LSB), index 15 = bit15 (MSB)
 *
 */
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
  Kiểm tra xem rawValue có phải lỗi giao tiếp không (không phải số).
 */
export function isCommError(rawValue: PcsRawValue): boolean {
  if (rawValue === undefined || rawValue === null) return false;
  return !isFinite(parseFloat(String(rawValue)));
}

/**
 Chuyển rawValue → chuỗi HEX 4 ký tự để hiển thị.
 */
export function toHex4(rawValue: PcsRawValue): string {
  const num = Math.floor(parseFloat(String(rawValue)));
  if (!isFinite(num)) return "----";
  const uint16 = ((num % 65536) + 65536) % 65536;
  return uint16.toString(16).toUpperCase().padStart(4, "0");
}

export function getPointRawValue(point: NormalizedPoint, statusMap: PcsStatusMap): PcsRawValue {
  const pointKey = point.pointId ? String(point.pointId) : "";
  if (pointKey && pointKey in statusMap) return statusMap[pointKey];
  return statusMap[String(point.deviceDataId)];
}

/**
 * Tính trạng thái của 1 point dựa vào statusMap.
 */
export function getPointState(
  point: NormalizedPoint,
  statusMap: PcsStatusMap,
): "idle" | "comm-error" | "alert" | "ok" {
  const raw = getPointRawValue(point, statusMap);
  if (raw === undefined) return "idle";
  if (isCommError(raw)) return "comm-error";
  const bits = parseBits(raw);
  if (!bits) return "idle";
  const hasAlert = bits.some(
    (b, i) => b === "1" && point.bitErrorFlgs[i] === "1" && !!point.bitErrorNames[i],
  );
  return hasAlert ? "alert" : "ok";
}

/**
 * Tính badge cảnh báo của 1 tab từ toàn bộ points trong tab.
 */
export function getTabBadge(
  points: NormalizedPoint[],
  statusMap: PcsStatusMap,
): "error" | "alert" | null {
  let hasAlert = false;
  for (const p of points) {
    const state = getPointState(p, statusMap);
    if (state === "comm-error") return "error";
    if (state === "alert") hasAlert = true;
  }
  return hasAlert ? "alert" : null;
}
export const parseJP = (text: string) => {
  const match = text.match(/パワコン(\d+)\s*ステータス(\d+)/);

  return {
    pcs: match ? Number(match[1]) : null,
    status: match ? Number(match[2]) : null,
  };
};
