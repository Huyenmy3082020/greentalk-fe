import type { RouteTitleContext } from "@/types";

import { getSearchParamValue } from "@/lib/configs";

export const getSurveillanceControlPageTitle = (ctx: RouteTitleContext): string => {
  const suType = getSearchParamValue(ctx.search, "suType");
  const peropdBaseFlag = getSearchParamValue(ctx.search, "peropdBaseFlag");

  const type = suType === "1" ? "Ai" : "Pi";
  const period = peropdBaseFlag === "1" ? "NormalPeriod" : "SpecialPeriod";

  return `common:title.utility.surveillanceTermControlSetting.${type}${period}`;
};
export const valueAoCheckValidation = (value: string): boolean => {
  const str = value.replace(/[ \t]+/g, "").split(".");

  if (str.length > 2) return true;

  if (!/^[0-9]{1,9}$/.test(str[0])) return true;

  if (str.length === 2 && !/^[0-9]{1,4}$/.test(str[1])) return true;

  return false;
};
