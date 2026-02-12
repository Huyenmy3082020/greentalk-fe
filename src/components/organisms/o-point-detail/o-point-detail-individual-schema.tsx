import z from "zod";

import type { TFunction } from "i18next";

export const settingValueSchema = (t: TFunction, significantL: number, significantR: number) => {
  const integerDigits = Math.max(1, significantL);
  const decimalDigits = Math.max(0, significantR);

  const pattern =
    decimalDigits > 0
      ? `^\\d{1,${integerDigits}}(\\.\\d{1,${decimalDigits}})?$`
      : `^\\d{1,${integerDigits}}$`;

  return z
    .string()
    .min(1, t("validation.required"))
    .max(12, t("validation.maxLength", { max: 12 }))
    .regex(
      new RegExp(pattern),
      t("validation.decimalLimit", {
        integer: integerDigits,
        decimal: decimalDigits,
      }),
    );
};
