import { type ColumnDef, type ColumnFiltersState, type SortingState } from "@tanstack/react-table";
import * as React from "react";

import { ATable } from "./a-table";
import { ATableAdvancedToolbar } from "./a-table-advanced-toolbar";
import { ATableColumnHeader } from "./a-table-column-header";
import { ATableFilterList } from "./a-table-filter-list";
import { ATableFilterMenu } from "./a-table-filter-menu";
import { DataTableSkeleton } from "./a-table-skeleton";
import { ATableSortList } from "./a-table-sort-list";
import { ATableToolbar } from "./a-table-toolbar";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { useTable } from "@/hooks/use-table";

type DemoRow = {
  id: string;
  name: string;
  age: number;
  score: number;
  createdAt: number; // timestamp (ms)
  status: "new" | "active" | "paused";
  tags: Array<"solar" | "wind" | "hydro">;
  isActive: boolean;
};

function createDemoData(count: number): DemoRow[] {
  const statuses: Array<DemoRow["status"]> = ["new", "active", "paused"];
  const tagPool: DemoRow["tags"] = ["solar", "wind", "hydro"];

  return Array.from({ length: count }, (_, i) => {
    const status = statuses[i % statuses.length] ?? "active";
    const tags = tagPool.filter((_, idx) => (i + idx) % 2 === 0);
    const base = new Date("2025-01-01").getTime();

    return {
      id: `r-${i + 1}`,
      name: ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"][i % 6] + ` ${i + 1}`,
      age: 18 + ((i * 7) % 40),
      score: (i * 9) % 101,
      createdAt: base + i * 24 * 60 * 60 * 1000,
      status,
      tags: (tags.length ? tags : ["solar"]) as DemoRow["tags"],
      isActive: i % 3 !== 0,
    };
  });
}

const demoData = createDemoData(48);

function textIncludes(rowValue: unknown, filterValue: unknown) {
  const value = String(rowValue ?? "").toLowerCase();
  const query = String(filterValue ?? "").toLowerCase();
  if (!query) return true;
  return value.includes(query);
}

function numberBetween(rowValue: unknown, filterValue: unknown) {
  const v = Number(rowValue);
  if (Number.isNaN(v)) return false;

  if (Array.isArray(filterValue) && filterValue.length === 2) {
    const min = Number(filterValue[0]);
    const max = Number(filterValue[1]);
    if (Number.isNaN(min) || Number.isNaN(max)) return true;
    return v >= min && v <= max;
  }

  const asNumber = Number(filterValue);
  if (Number.isNaN(asNumber)) return true;
  return v === asNumber;
}

function oneOf(rowValue: unknown, filterValue: unknown) {
  const values = Array.isArray(filterValue) ? filterValue : filterValue ? [filterValue] : [];
  if (values.length === 0) return true;
  return values.includes(rowValue);
}

function anyTag(rowValue: unknown, filterValue: unknown) {
  const rowTags = Array.isArray(rowValue) ? rowValue : [];
  const selected = Array.isArray(filterValue) ? filterValue : filterValue ? [filterValue] : [];
  if (selected.length === 0) return true;
  return selected.some((t) => rowTags.includes(t));
}

function boolEquals(rowValue: unknown, filterValue: unknown) {
  if (filterValue === undefined || filterValue === null || filterValue === "") return true;
  const wanted = String(filterValue).toLowerCase() === "true";
  return Boolean(rowValue) === wanted;
}

function DemoTable({
  mode,
}: {
  mode: "basic" | "toolbar" | "advanced-menu" | "advanced-list" | "sort-list";
}) {
  const columns = React.useMemo<ColumnDef<DemoRow>[]>(() => {
    return [
      {
        accessorKey: "name",
        header: ({ column }) => <ATableColumnHeader column={column} label="Name" />,
        cell: ({ row }) => row.original.name,
        filterFn: (row, id, value) => textIncludes(row.getValue(id), value),
        meta: {
          label: "Name",
          variant: "text",
          placeholder: "Contains...",
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "age",
        header: ({ column }) => <ATableColumnHeader column={column} label="Age" />,
        cell: ({ row }) => row.original.age,
        filterFn: (row, id, value) => numberBetween(row.getValue(id), value),
        meta: {
          label: "Age",
          variant: "number",
          unit: "y",
          placeholder: "0",
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "score",
        header: ({ column }) => <ATableColumnHeader column={column} label="Score" />,
        cell: ({ row }) => row.original.score,
        filterFn: (row, id, value) => numberBetween(row.getValue(id), value),
        meta: {
          label: "Score",
          variant: "range",
          range: [0, 100],
          unit: "%",
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => <ATableColumnHeader column={column} label="Created at" />,
        cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
        filterFn: (row, id, value) => numberBetween(row.getValue(id), value),
        meta: {
          label: "Created at",
          variant: "date",
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "status",
        header: ({ column }) => <ATableColumnHeader column={column} label="Status" />,
        cell: ({ row }) => row.original.status,
        filterFn: (row, id, value) => oneOf(row.getValue(id), value),
        meta: {
          label: "Status",
          variant: "select",
          options: [
            { label: "New", value: "new" },
            { label: "Active", value: "active" },
            { label: "Paused", value: "paused" },
          ],
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "tags",
        header: ({ column }) => <ATableColumnHeader column={column} label="Tags" />,
        cell: ({ row }) => row.original.tags.join(", "),
        filterFn: (row, id, value) => anyTag(row.getValue(id), value),
        meta: {
          label: "Tags",
          variant: "multiSelect",
          options: [
            { label: "Solar", value: "solar" },
            { label: "Wind", value: "wind" },
            { label: "Hydro", value: "hydro" },
          ],
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: "isActive",
        header: ({ column }) => <ATableColumnHeader column={column} label="Active" />,
        cell: ({ row }) => (row.original.isActive ? "true" : "false"),
        filterFn: (row, id, value) => boolEquals(row.getValue(id), value),
        meta: {
          label: "Active",
          variant: "boolean",
        },
        enableColumnFilter: true,
      },
    ];
  }, []);

  const { table } = useTable<DemoRow>({
    data: demoData,
    columns,
    pageCount: 1,
    // For Storybook we keep query param names stable and predictable
    queryKeys: {
      page: "page",
      perPage: "perPage",
      sort: "sort",
      filters: "filters",
      joinOperator: "joinOperator",
    },
    // Storybook URL updates should be fast and not spam history
    history: "replace",
    shallow: true,
  });

  /**
   * `useTable()` is configured for server-side (manual) sorting/filtering/pagination.
   * In stories, we simulate the server by applying sorting/filtering/pagination locally
   * and pushing the resulting "paged rows" back into the table options.
   *
   * This keeps the story aligned with the team's real integration pattern.
   */
  const fullData = demoData;
  const pagination = table.getState().pagination;
  const sorting = table.getState().sorting;
  const columnFilters = table.getState().columnFilters;

  const applySorting = React.useCallback((rows: DemoRow[], sorting: SortingState) => {
    if (!sorting.length) return rows;
    const [{ id, desc }] = sorting;
    if (!id) return rows;
    const idKey = id as keyof DemoRow;
    return [...rows].sort((a, b) => {
      const av = a[idKey];
      const bv = b[idKey];
      if (av === bv) return 0;
      if (av === undefined) return 1;
      if (bv === undefined) return -1;

      // Handle number/string consistently for demo purposes
      if (typeof av === "number" && typeof bv === "number") {
        return desc ? bv - av : av - bv;
      }
      const as = String(av);
      const bs = String(bv);
      return desc ? bs.localeCompare(as) : as.localeCompare(bs);
    });
  }, []);

  const applyColumnFilters = React.useCallback((rows: DemoRow[], filters: ColumnFiltersState) => {
    if (!filters.length) return rows;
    return rows.filter((row) =>
      filters.every((f) => {
        const key = f.id as keyof DemoRow;
        const value = row[key];
        // We reuse the small filter helpers above for demo behavior
        if (key === "name") return textIncludes(value, f.value);
        if (key === "age" || key === "score" || key === "createdAt")
          return numberBetween(value, f.value);
        if (key === "status") return oneOf(value, f.value);
        if (key === "tags") return anyTag(value, f.value);
        if (key === "isActive") return boolEquals(value, f.value);
        return true;
      }),
    );
  }, []);

  React.useEffect(() => {
    const filtered = applyColumnFilters(fullData, columnFilters);
    const sorted = applySorting(filtered, sorting);

    const total = sorted.length;
    const pageCount = Math.max(1, Math.ceil(total / pagination.pageSize));

    const start = pagination.pageIndex * pagination.pageSize;
    const paged = sorted.slice(start, start + pagination.pageSize);

    table.setOptions((prev) => ({
      ...prev,
      data: paged,
      pageCount,
    }));
  }, [
    applyColumnFilters,
    applySorting,
    columnFilters,
    fullData,
    pagination.pageIndex,
    pagination.pageSize,
    sorting,
    table,
  ]);

  const toolbar = mode === "toolbar" ? <ATableToolbar table={table} viewOptions /> : null;

  const advanced =
    mode === "advanced-menu" ? (
      <ATableAdvancedToolbar table={table}>
        <ATableFilterMenu table={table} />
      </ATableAdvancedToolbar>
    ) : mode === "advanced-list" ? (
      <ATableAdvancedToolbar table={table}>
        <ATableFilterList table={table} />
      </ATableAdvancedToolbar>
    ) : null;

  const sortList =
    mode === "sort-list" ? (
      <ATableAdvancedToolbar table={table}>
        <ATableSortList table={table} />
      </ATableAdvancedToolbar>
    ) : null;

  return (
    <div className="max-w-5xl">
      {toolbar}
      {advanced}
      {sortList}
      <ATable table={table} />
    </div>
  );
}

const meta: Meta<typeof ATable> = {
  title: "Atoms/ATable",
  component: ATable,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: () => <DemoTable mode="basic" />,
};

export const WithToolbar_AllFilterVariants: Story = {
  render: () => <DemoTable mode="toolbar" />,
};

export const AdvancedFilterMenu_URLSynced: Story = {
  render: () => <DemoTable mode="advanced-menu" />,
};

export const AdvancedFilterList_URLSynced: Story = {
  render: () => <DemoTable mode="advanced-list" />,
};

export const SortList: Story = {
  render: () => <DemoTable mode="sort-list" />,
};

export const LoadingSkeleton: Story = {
  render: () => (
    <div className="max-w-5xl">
      <DataTableSkeleton columnCount={7} filterCount={6} />
    </div>
  ),
};
