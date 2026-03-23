import type { RouteTitleContext } from "@/types";

import { getSearchParamValue } from "@/lib/configs";

export const getSurveillanceControlPageTitle = (ctx: RouteTitleContext): string => {
  const suType = getSearchParamValue(ctx.search, "suType");
  const peropdBaseFlag = getSearchParamValue(ctx.search, "peropdBaseFlag");

  const type = suType === "1" ? "Ai" : "Pi";
  const period = peropdBaseFlag === "1" ? "NormalPeriod" : "SpecialPeriod";

  return `common:title.utility.surveillanceTermControlSetting.${type}${period}`;
};
