import { z } from "zod";

export type ATableConfig = typeof TABLE_CONFIG;

const LABEL_IS_EMPTY = "Is empty";
const LABEL_IS_NOT_EMPTY = "Is not empty";

export const TABLE_CONFIG = {
  textOperators: [
    { label: "Contains", value: "iLike" as const },
    { label: "Does not contain", value: "notILike" as const },
    { label: "Is", value: "eq" as const },
    { label: "Is not", value: "ne" as const },
    { label: LABEL_IS_EMPTY, value: "isEmpty" as const },
    { label: LABEL_IS_NOT_EMPTY, value: "isNotEmpty" as const },
  ],
  numericOperators: [
    { label: "Is", value: "eq" as const },
    { label: "Is not", value: "ne" as const },
    { label: "Is less than", value: "lt" as const },
    { label: "Is less than or equal to", value: "lte" as const },
    { label: "Is greater than", value: "gt" as const },
    { label: "Is greater than or equal to", value: "gte" as const },
    { label: "Is between", value: "isBetween" as const },
    { label: LABEL_IS_EMPTY, value: "isEmpty" as const },
    { label: LABEL_IS_NOT_EMPTY, value: "isNotEmpty" as const },
  ],
  dateOperators: [
    { label: "Is", value: "eq" as const },
    { label: "Is not", value: "ne" as const },
    { label: "Is before", value: "lt" as const },
    { label: "Is after", value: "gt" as const },
    { label: "Is on or before", value: "lte" as const },
    { label: "Is on or after", value: "gte" as const },
    { label: "Is between", value: "isBetween" as const },
    { label: "Is relative to today", value: "isRelativeToToday" as const },
    { label: LABEL_IS_EMPTY, value: "isEmpty" as const },
    { label: LABEL_IS_NOT_EMPTY, value: "isNotEmpty" as const },
  ],
  selectOperators: [
    { label: "Is", value: "eq" as const },
    { label: "Is not", value: "ne" as const },
    { label: LABEL_IS_EMPTY, value: "isEmpty" as const },
    { label: LABEL_IS_NOT_EMPTY, value: "isNotEmpty" as const },
  ],
  multiSelectOperators: [
    { label: "Has any of", value: "inArray" as const },
    { label: "Has none of", value: "notInArray" as const },
    { label: LABEL_IS_EMPTY, value: "isEmpty" as const },
    { label: LABEL_IS_NOT_EMPTY, value: "isNotEmpty" as const },
  ],
  booleanOperators: [
    { label: "Is", value: "eq" as const },
    { label: "Is not", value: "ne" as const },
  ],
  sortOrders: [
    { label: "Asc", value: "asc" as const },
    { label: "Desc", value: "desc" as const },
  ],
  filterVariants: [
    "text",
    "number",
    "range",
    "date",
    "dateRange",
    "boolean",
    "select",
    "multiSelect",
  ] as const,
  operators: [
    "iLike",
    "notILike",
    "eq",
    "ne",
    "inArray",
    "notInArray",
    "isEmpty",
    "isNotEmpty",
    "lt",
    "lte",
    "gt",
    "gte",
    "isBetween",
    "isRelativeToToday",
  ] as const,
  joinOperators: ["and", "or"] as const,
  cellEmpty: "ー",
};

export const sortingTableSchema = z.object({
  id: z.string(),
  desc: z.boolean(),
});

export const filterTableSchema = z.object({
  id: z.string(),
  value: z.union([z.string(), z.array(z.string())]),
  variant: z.enum(TABLE_CONFIG.filterVariants),
  operator: z.enum(TABLE_CONFIG.operators),
  filterId: z.string(),
});

export type SortingTableSchema = z.infer<typeof sortingTableSchema>;
export type FilterTableSchema = z.infer<typeof filterTableSchema>;
