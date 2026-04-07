import type { AxiosError } from "axios";
import type { TFunction } from "i18next";

import { TrendErrorCode, type ApiError, type TrendErrorCodeType } from "@/types";

const trendErrorCodeSet = new Set(Object.values(TrendErrorCode));

export const isTrendErrorCode = (error: AxiosError<ApiError>) => {
  const code = error?.response?.data?.error;
  return code ? trendErrorCodeSet.has(code as TrendErrorCodeType) : false;
};

export const getTrendErrorMessage = (
  t: TFunction,
  error: AxiosError<ApiError>,
  invalidField?: string | null,
) => {
  const code = error?.response?.data?.error as TrendErrorCodeType;
  if (!code) return "";
  return {
    [TrendErrorCode.OLD_FILE]: `${t("oldFile")} \n ${invalidField || ""}`,
    [TrendErrorCode.INTERNAL_FILE]: t("canReadFile"),
  }[code];
};
