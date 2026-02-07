import z from "zod";

import type { TFunction } from "i18next";

export const settingValueSchema = (t: TFunction, integerDigits: number, decimalDigits: number) => {
  const decimalRegex = new RegExp(`^\\d{1,${integerDigits}}(\\.\\d{1,${decimalDigits}})?$`);

  return z
    .string({ error: t("validation.required") })
    .min(1, t("validation.required"))
    .refine((val) => decimalRegex.test(val.trim()), {
      message: t("validation.decimalLimit", {
        integer: integerDigits,
        decimal: decimalDigits,
      }),
    });
};
