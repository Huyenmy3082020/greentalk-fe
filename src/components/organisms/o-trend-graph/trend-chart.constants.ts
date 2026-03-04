/**
 * Khoảng cách pixel giữa các trục Y khi có nhiều trục
 */
export const AXIS_OFFSET = 30;

/**
 * Danh sách các tùy chọn zoom cho biểu đồ trend
 * value = 0 → ALL (hiển thị toàn bộ), value > 0 → số phút
 */
export const ZOOM_OPTIONS = [
  { value: 5, label: "5" },
  { value: 10, label: "10" },
  { value: 30, label: "30" },
  { value: 0, label: "ALL" },
] as const;

/**
 * Kiểm tra chuỗi có phải số hợp lệ không
 * @param val - Chuỗi cần kiểm tra
 * @returns true nếu chuỗi là số hợp lệ
 */
export const isValidNumber = (val: string): boolean => /^-?\d+(\.\d+)?$/.test(val.trim());
