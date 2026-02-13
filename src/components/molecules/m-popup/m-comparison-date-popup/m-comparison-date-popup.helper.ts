import { formatDateTime } from "@/lib/helpers";
import { ComparisonDate, type ComparisonDateItem } from "@/types";

export const hasEnableComparisonBefore = (currentIndex: number, array: ComparisonDateItem[]) => {
  /** Comparison Date 1 always enable */
  if (currentIndex === 0) return true;
  return array?.slice(0, currentIndex)?.every((item) => item.enabled);
};

export const getComparisonDates = (comparisonDates?: ComparisonDateItem[]) => {
  const enableComparisonDates = (comparisonDates ?? []).filter(
    (d, index, array) =>
      d.enabled &&
      hasEnableComparisonBefore(index, array) &&
      ((d.type === ComparisonDate.SECTION && !!d.dateSection) ||
        (d.type === ComparisonDate.SPECIFIED && !!d.dateSpecified)),
  );
  return enableComparisonDates.map((d) =>
    d.dateSection && d.type === ComparisonDate.SECTION
      ? d.dateSection
      : formatDateTime(d.dateSpecified, "DISPLAY_WITH_TIME"),
  );
};
