/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ATableConfig, FilterTableSchema } from "@/lib/configs";
import type { Cell, ColumnSort, Row, RowData } from "@tanstack/react-table";

/**
 * ATable is a thin UI layer on top of TanStack Table.
 *
 * Key ideas:
 * - We store *column UI metadata* in `columnDef.meta` (labels, filter UI type, options…)
 * - We store *query-string keys* in `table.options.meta.queryKeys` to let sub-components
 *   (FilterMenu/FilterList) sync filter state to the URL via `nuqs`.
 *
 * See `src/hooks/use-table.ts` for how `queryKeys` are injected into `table.options.meta`.
 */
declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    /**
     * Query-string parameter names used by ATable's URL-synced subcomponents.
     *
     * Default keys are set by `useTable()` hook, but you can override them
     * if your route already uses those query params for something else.
     */
    queryKeys?: QueryKeys;

    selectRow?: TData | null;

    onSelectRow?: (row: TData) => void;

    /**
     * Callback to remove rows by their IDs.
     * Used by column definitions that need delete actions without coupling to closure deps.
     */
    removeRows?: (ids: string[]) => void;
  }

  interface ColumnMeta<TData extends RowData, TValue> {
    /**
     * Human-readable label used across the table UI:
     * - column header label
     * - filter chip label
     * - view-options column list
     */
    label?: string;
    /**
     * Placeholder shown in filter inputs.
     */
    placeholder?: string;
    /**
     * Controls which filter UI is rendered (text/number/date/select/…).
     * Used by:
     * - `ATableToolbar` (simple inline filters)
     * - `ATableFilterMenu` / `ATableFilterList` (advanced filters)
     */
    variant?: FilterVariant;
    /**
     * Options for select/multiSelect filters.
     */
    options?: ATableOption[];
    /**
     * Numeric range for range/slider filters.
     * If omitted, some components will try to infer from faceted min/max values.
     */
    range?: [number, number];
    /**
     * Display unit for numeric filters (e.g. "kWh", "%").
     */
    unit?: string;
    /**
     * Optional icon shown next to field labels in filter pickers.
     */
    icon?: React.FC<React.SVGProps<SVGSVGElement>>;
    /**
     * Optional classname for header
     */
    headerClassName?: string;
    /**
     * Optional classname for cell
     */
    cellClassName?: string | ((row: TData) => string);
    onCellClick?: (cell: Cell<TData, unknown>, row: Row<TData>, index?: number) => void;
  }
}

/**
 * Names of query-string parameters used by `useTable()` and ATable's advanced filter UI.
 *
 * - page/perPage/sort are handled by `useTable()`
 * - filters/joinOperator are handled by `ATableFilterMenu`/`ATableFilterList`
 */
export interface QueryKeys {
  page: string;
  perPage: string;
  sort: string;
  filters: string;
  joinOperator: string;
}

/**
 * Option model for select/multiSelect filters.
 * Used by `ColumnMeta.options` and rendered by `ATableFacetedFilter` / advanced filters.
 */
export interface ATableOption {
  label: string;
  value: string;
  count?: number;
  icon?: React.FC<React.SVGProps<SVGSVGElement>>;
}

/**
 * Operator names come from `TABLE_CONFIG.operators`.
 * These are persisted to URL (advanced filter) and should be treated as API contracts.
 */
export type FilterOperator = ATableConfig["operators"][number];
export type FilterVariant = ATableConfig["filterVariants"][number];
export type JoinOperator = ATableConfig["joinOperators"][number];

/**
 * Sorting state with id typed as keyof TData.
 *
 * Used by `useTable()` + `getSortingStateParser()` to safely parse & validate sorting
 * state from query-string.
 */
export interface ExtendedColumnSort<TData> extends Omit<ColumnSort, "id"> {
  id: Extract<keyof TData, string>;
}

/**
 * Advanced filter item stored in query-string (see `FilterItemSchema` in `table-parsers.ts`).
 *
 * Notes:
 * - `id` is the column id (usually the accessorKey)
 * - `filterId` is a stable unique id for UI (remove/update/reorder without collisions)
 * - `value` shape depends on `variant`:
 *   - text/number/date/boolean/select: string
 *   - multiSelect/dateRange/isBetween: string[]
 */
export interface ExtendedColumnFilter<TData> extends FilterTableSchema {
  id: Extract<keyof TData, string>;
}

export interface ATableRowsAction<TData> {
  rows: Row<TData>[];
  variant: "update" | "delete";
}

export interface ATableRowAction<TData> {
  row: Row<TData>;
  variant: "update" | "delete";
}
