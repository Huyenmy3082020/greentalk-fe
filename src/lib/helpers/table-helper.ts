import { TABLE_CONFIG } from "../configs/table";

import type {
  ExtendedColumnFilter,
  FilterOperator,
  FilterVariant,
} from "@/components/atoms/a-table/a-table.types";
import type { Column } from "@tanstack/react-table";

/**
 * Get common pinning styles.
 * @description
 * Get common pinning styles based on column.
 * @param column - Column.
 * @param withBorder - With border.
 * @returns Common pinning styles.
 */
export function getCommonPinningStyles<TData>({
  column,
  withBorder = false,
}: {
  column: Column<TData>;
  withBorder?: boolean;
}): React.CSSProperties {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn = isPinned === "left" && column.getIsLastColumn("left");
  const isFirstRightPinnedColumn = isPinned === "right" && column.getIsFirstColumn("right");

  return {
    boxShadow: withBorder
      ? isLastLeftPinnedColumn
        ? "-4px 0 4px -4px var(--border) inset"
        : isFirstRightPinnedColumn
          ? "4px 0 4px -4px var(--border) inset"
          : undefined
      : undefined,
    left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
    opacity: isPinned ? 0.97 : 1,
    position: isPinned ? "sticky" : "relative",
    width: column.getSize(),
    zIndex: isPinned ? 1 : undefined,
  };
}

/**
 * Get filter operators.
 * @description
 * Get filter operators based on filter variant.
 * @param filterVariant - Filter variant.
 * @returns Filter operators.
 */
export function getFilterOperators(filterVariant: FilterVariant) {
  const operatorMap: Record<FilterVariant, { label: string; value: FilterOperator }[]> = {
    text: TABLE_CONFIG.textOperators,
    number: TABLE_CONFIG.numericOperators,
    range: TABLE_CONFIG.numericOperators,
    date: TABLE_CONFIG.dateOperators,
    dateRange: TABLE_CONFIG.dateOperators,
    boolean: TABLE_CONFIG.booleanOperators,
    select: TABLE_CONFIG.selectOperators,
    multiSelect: TABLE_CONFIG.multiSelectOperators,
  };

  return operatorMap[filterVariant] ?? TABLE_CONFIG.textOperators;
}

/**
 * Get default filter operator.
 * @description
 * Get default filter operator based on filter variant.
 * @param filterVariant - Filter variant.
 * @returns Default filter operator.
 */
export function getDefaultFilterOperator(filterVariant: FilterVariant) {
  const operators = getFilterOperators(filterVariant);

  return operators[0]?.value ?? (filterVariant === "text" ? "iLike" : "eq");
}

/**
 * Get valid filters.
 * @description
 * Filter out invalid filters from filters.
 * @param filters - Filters.
 * @returns Valid filters.
 */
export function getValidFilters<TData>(
  filters: ExtendedColumnFilter<TData>[],
): ExtendedColumnFilter<TData>[] {
  return filters.filter(
    (filter) =>
      filter.operator === "isEmpty" ||
      filter.operator === "isNotEmpty" ||
      (Array.isArray(filter.value)
        ? filter.value.length > 0
        : filter.value !== "" && filter.value !== null && filter.value !== undefined),
  );
}
