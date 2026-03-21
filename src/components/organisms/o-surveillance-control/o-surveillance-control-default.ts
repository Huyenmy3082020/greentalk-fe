export const PERIOPD_BASE_FLAG = {
  WORK: "1", // 稼働日 - Ngày làm việc
  NOT_WORK: "0", // 非稼働日 - Ngày nghỉ
} as const;

export type PeropdBaseFlagType = (typeof PERIOPD_BASE_FLAG)[keyof typeof PERIOPD_BASE_FLAG];
export const POINT_TYPE = {
  AO: "00000001000",
  AO_ENUM: "00000000010",
  DO: "00000100000",
} as const;
export const MAX_SELECT_POINT = 8;
export const KEEP_LIMIT_TIME_MAX = 60;
