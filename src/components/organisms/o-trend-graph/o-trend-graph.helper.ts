import type { TFunction } from "i18next";

import { TrendErrorCode, type TrendErrorCodeType } from "@/types";

const trendErrorCodeSet = new Set(Object.values(TrendErrorCode));

export const isTrendErrorCode = (code: string): code is TrendErrorCodeType => {
  return trendErrorCodeSet.has(code as TrendErrorCodeType);
};

export const getTrendErrorMessage = (
  t: TFunction,
  errorCode: TrendErrorCodeType,
  invalidField?: string | null,
) => {
  return {
    [TrendErrorCode.OLD_FILE]: `${t("oldFile")} \n ${invalidField || ""}`,
    [TrendErrorCode.INTERNAL_FILE]: t("canReadFile"),
  }[errorCode];
};
