// ============================================================
// CONSTANTS
// ============================================================

import { Y_AXIS_OFFSET_AI, Y_AXIS_OFFSET_PI } from "./o-management-realtime.constant";

import { MGRealTimeTickMode, type AdjustYOffsetResult, type MGRealTimeTickModeType } from "@/types";

// ============================================================
// adjustYOffset
// Tương đương: adjustYOffset() trong code gốc
// Tính lại offset các trục Y sau khi legend click ẩn/hiện series
//
// Params:
//   units      — danh sách đơn vị theo index point (all_Unit_Ai / all_Unit)
//   visible    — trạng thái visible của từng series sau khi click
//   tickMode   — UNIT: group theo đơn vị, POINT: mỗi point 1 trục
//   offsetStep — khoảng cách giữa các trục (45 Ai / 60 Pi)
// ============================================================

export function adjustYOffset(
  units: string[],
  visible: boolean[],
  tickMode: MGRealTimeTickModeType,
  offsetStep: number,
): AdjustYOffsetResult {
  const isGroupByUnit = tickMode === MGRealTimeTickMode.UNIT;

  // --- Bước 1: Xác định unit nào đang visible ---
  // tương đương: view[unit] + skipGroup trong code gốc
  // viewByUnit: nếu ít nhất 1 series cùng đơn vị visible → true
  const viewByUnit: Record<string, boolean> = {};
  const processedUnits = new Set<string>();

  units.forEach((unit, i) => {
    if (!processedUnits.has(unit)) {
      viewByUnit[unit] = visible[i] ?? false;
      if (isGroupByUnit) processedUnits.add(unit);
    } else {
      // UNIT mode: OR visible — có 1 series visible là đủ
      if (visible[i]) viewByUnit[unit] = true;
    }
  });

  // --- Bước 2: Tính offset ---
  // tương đương: vòng lặp offsetLeft/offsetRight trong code gốc
  const offsets: number[] = new Array(units.length).fill(0);
  let offsetLeft = 0;
  let offsetRight = 0;

  if (!isGroupByUnit) {
    // POINT mode: mỗi series 1 trục riêng
    units.forEach((unit, i) => {
      const isRight = i % 2 !== 0;
      if (visible[i]) {
        if (!isRight) {
          offsetLeft += offsetStep;
          offsets[i] = offsetLeft;
        } else {
          offsetRight += offsetStep;
          offsets[i] = offsetRight;
        }
      } else {
        offsets[i] = 0;
      }
    });
  } else {
    // UNIT mode: duyệt theo thứ tự xuất hiện đầu tiên của mỗi unit
    // đảm bảo offset tăng đúng thứ tự trái/phải như code gốc
    const processedInOffset = new Set<string>();
    const orderedGroups: { unit: string; isRight: boolean }[] = [];
    const seenInOrder = new Set<string>();

    units.forEach((unit, i) => {
      if (!seenInOrder.has(unit)) {
        orderedGroups.push({ unit, isRight: i % 2 !== 0 });
        seenInOrder.add(unit);
      }
    });

    orderedGroups.forEach(({ unit, isRight }) => {
      if (processedInOffset.has(unit)) return;
      processedInOffset.add(unit);

      const isVisible = viewByUnit[unit] ?? false;

      if (isVisible) {
        if (!isRight) offsetLeft += offsetStep;
        else offsetRight += offsetStep;
      }

      // Gán offset cho tất cả series cùng đơn vị
      units.forEach((u, j) => {
        if (u === unit) {
          offsets[j] = isVisible ? (!isRight ? offsetLeft : offsetRight) : 0;
        }
      });
    });
  }

  // --- Bước 3: Tính titles ---
  // tương đương: unitName trong legendItemClick code gốc
  const titles = offsets.map((offset, i) => (offset === 0 ? "" : `(${units[i]})`));

  return { offsets, titles };
}

// ============================================================
// adjustAiYOffset / adjustPiYOffset — wrapper với offset cố định
// Dùng trong legendItemClick handler của React component
// ============================================================

export function adjustAiYOffset(
  units: string[],
  visible: boolean[],
  tickMode: MGRealTimeTickModeType,
): AdjustYOffsetResult {
  return adjustYOffset(units, visible, tickMode, Y_AXIS_OFFSET_AI);
}

export function adjustPiYOffset(units: string[], visible: boolean[]): AdjustYOffsetResult {
  // Pi luôn group theo đơn vị
  return adjustYOffset(units, visible, MGRealTimeTickMode.UNIT, Y_AXIS_OFFSET_PI);
}
