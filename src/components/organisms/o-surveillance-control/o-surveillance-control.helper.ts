import type { RouteTitleContext } from "@/types";

import { getSearchParamValue } from "@/lib/configs";

export const getSurveillanceControlPageTitle = (ctx: RouteTitleContext): string => {
  const suType = getSearchParamValue(ctx.search, "suType");
  const peropdBaseFlag = getSearchParamValue(ctx.search, "peropdBaseFlag");

  const type = suType === "3" ? "Ai" : "Pi";
  const period = peropdBaseFlag === "1" ? "NormalPeriod" : "SpecialPeriod";

  return `common:title.utility.surveillanceTermControlSetting.${type}${period}`;
};
export const valueAoCheckValidation = (value: string): boolean => {
  // Xóa toàn bộ khoảng trắng (space + tab) trong chuỗi
  // Sau đó tách chuỗi thành mảng dựa theo dấu "."
  const str = value.replace(/[ \t]+/g, "").split(".");

  // Nếu có nhiều hơn 1 dấu "." (tức là mảng có > 2 phần tử) => sai format
  if (str.length > 2) return true;

  // Kiểm tra phần nguyên (trước dấu ".")
  // Phải là số và có từ 1 đến 9 chữ số
  if (!/^[0-9]{1,9}$/.test(str[0])) return true;

  // Nếu có phần thập phân (sau dấu ".")
  // thì phần này phải là số và có từ 1 đến 4 chữ số
  if (str.length === 2 && !/^[0-9]{1,4}$/.test(str[1])) return true;

  // Nếu qua hết các điều kiện trên => hợp lệ
  return false;
};
