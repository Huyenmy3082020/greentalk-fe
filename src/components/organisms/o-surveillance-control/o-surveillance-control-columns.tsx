import { Trash2Icon } from "lucide-react";

import type {
  OnCellClickSurveillanceControlRow,
  SearchPoint,
  SurveillanceControlPoint,
  SurveillanceControlRow,
} from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

const cssCommon = "flex items-center text-foreground  cursor-pointer flex-col";

const renderAlertCell = (
  value: string | null,
  controls: string[],
  onClick: () => void,
  t: TFunction,
) => (
  <div className={cssCommon} onClick={onClick}>
    <Body2 className="mb-2">{value ?? EMPTY_DATA}</Body2>

    <Body2 className="text-center">{t("table.control")}</Body2>
    {controls?.length > 0 ? (
      <div className="w-full">
        {controls.map((c, i) => (
          <Body2 className="whitespace-pre-line text-center" key={i}>
            {c}
          </Body2>
        ))}
      </div>
    ) : (
      <Body2 className="text-center">{t("table.controlEmpty")}</Body2>
    )}
  </div>
);

// ---- columns common ----
const getCommonColumns = (t: (key: string) => string): ColumnDef<SurveillanceControlRow>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <ACheckbox
        checked={
          table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="translate-y-0.5 size-5"
      />
    ),
    cell: ({ row }) => (
      <ACheckbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="translate-y-0.5 size-5"
      />
    ),
    meta: {
      cellClassName: "align-middle",
    },
    enableSorting: false,
    enableHiding: false,
    size: 50,
  },
  {
    id: "periodTime",
    accessorKey: "periodTime",
    header: ({ column }) => (
      <ATableColumnHeader
        className="justify-center"
        column={column}
        label={t("table.periodTime")}
      />
    ),

    cell: ({ cell }) => (
      <Body2 className="text-center">
        {cell.getValue<SurveillanceControlRow["periodTime"]>() || EMPTY_DATA}
      </Body2>
    ),
    meta: {
      cellClassName: "align-middle",
    },
    size: 50,
  },
];

//  — Demand ----
const getDemandOnlyColumns = (
  t: TFunction,
  onCellClick: OnCellClickSurveillanceControlRow,
): ColumnDef<SurveillanceControlRow>[] => [
  {
    id: "demandDesiredValue",
    accessorKey: "demandDesiredValue",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("table.demandDesiredValue")} />
    ),
    cell: ({ cell }) => (
      <Body2 className="text-center">
        {cell.getValue<SurveillanceControlRow["demandDesiredValue"]>() || EMPTY_DATA}
      </Body2>
    ),
    size: 200,
  },
  // màn 11 cột
  ...[
    { id: "alertLevel_100_0", label: "table.alertLevelName100_0", li: 0, ti: 0 },
    { id: "alertLevel_100_1", label: "table.alertLevelName100_1", li: 0, ti: 1 },
    { id: "alertLevel_200_0", label: "table.alertLevelName200_0", li: 1, ti: 0 },
    { id: "alertLevel_200_1", label: "table.alertLevelName200_1", li: 1, ti: 1 },
    { id: "alertLevel_300_0", label: "table.alertLevelName300_0", li: 2, ti: 0 },
    { id: "alertLevel_300_1", label: "table.alertLevelName300_1", li: 2, ti: 1 },
    { id: "alertLevel_400_0", label: "table.alertLevelName400_0", li: 3, ti: 0 },
    { id: "alertLevel_400_1", label: "table.alertLevelName400_1", li: 3, ti: 1 },
  ].map(
    ({ id, label, li, ti }, index): ColumnDef<SurveillanceControlRow> => ({
      id,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t(`${label}.type`)}
          subLabel={t(`${label}.label`)}
        />
      ),
      cell: ({ row }) =>
        renderAlertCell(
          row.original.alertLevelValue?.[li]?.[ti] ?? null,
          row.original.alertLevelControls?.[li]?.[ti] ?? [],
          () => onCellClick(row.original, li, ti, row.index),
          t,
        ),
      meta: {
        cellClassName: index === 0 ? "align-middle" : "align-top",
      },
      minSize: 200,
      maxSize: 200,
      size: 200,
    }),
  ),
];

const getLimitOnlyColumns = (
  t: TFunction,
  onCellClick: OnCellClickSurveillanceControlRow,
): ColumnDef<SurveillanceControlRow>[] => [
  // màn 6 cột
  ...[
    { id: "alertLevel_100_0", label: "table.upperLimitOccurrence", li: 0, ti: 0 },
    { id: "alertLevel_100_1", label: "table.upperLimitRestoration", li: 0, ti: 1 },
    { id: "alertLevel_200_0", label: "table.lowerLimitOccurrence", li: 1, ti: 0 },
    { id: "alertLevel_200_1", label: "table.lowerLimitRestoration", li: 1, ti: 1 },
  ].map(
    ({ id, label, li, ti }): ColumnDef<SurveillanceControlRow> => ({
      id,
      header: ({ column }) => (
        <ATableColumnHeader className="justify-center" column={column} label={t(label)} />
      ),
      cell: ({ row }) =>
        renderAlertCell(
          row.original.alertLevelValue?.[li]?.[ti] ?? null,
          row.original.alertLevelControls?.[li]?.[ti] ?? [],
          () => onCellClick(row.original, li, ti, row.index),
          t,
        ),
      size: 200,
      meta: {
        cellClassName: "align-top",
      },
    }),
  ),
];

export const getSurveillanceControlColumns = ({
  t,
  onCellClick,
  surveillanceType,
  onExclusion,
}: {
  t: TFunction;
  onCellClick: OnCellClickSurveillanceControlRow;
  surveillanceType: number;
  onExclusion: (rows: SurveillanceControlRow[]) => void;
}): ColumnDef<SurveillanceControlRow>[] => [
  ...getCommonColumns(t),
  ...(surveillanceType === 1
    ? getDemandOnlyColumns(t, onCellClick)
    : getLimitOnlyColumns(t, onCellClick)),
  {
    id: "actions",
    header: () => null,
    enableColumnFilter: false,
    enableHiding: false,
    maxSize: 60,
    meta: {
      cellClassName: "align-middle",
    },
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-center">
          <AButton
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              onExclusion([row.original]);
            }}
          >
            <Trash2Icon className="size-5 text-red-500" />
          </AButton>
        </div>
      );
    },
  },
];

export const getSearchPointColumns = ({
  t,
  selectedSearchPoint,
  onSelectPoint,
}: {
  t: (key: string) => string;
  selectedSearchPoint: SearchPoint | null;
  onSelectPoint: (point: SearchPoint) => void;
}): ColumnDef<SearchPoint>[] => [
  {
    id: "select",
    size: 40,
    header: () => null,
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <input
          type="radio"
          name="searchRadio"
          value={row.original.id}
          checked={selectedSearchPoint?.pointId === row.original.pointId}
          onChange={() => onSelectPoint(row.original)}
          className="size-4 cursor-pointer accent-primary"
        />
      </div>
    ),
  },
  {
    id: "pointId",
    accessorKey: "pointId",
    size: 100,
    header: ({ column }) => (
      <ATableColumnHeader className="justify-center" column={column} label={t("modal.table1.id")} />
    ),
    cell: ({ cell }) => (
      <Body2 className="text-center">{cell.getValue<SearchPoint["pointId"]>() || EMPTY_DATA}</Body2>
    ),
  },
  {
    id: "pointName",
    accessorKey: "pointName",
    size: 300,
    header: ({ column }) => (
      <ATableColumnHeader
        className="justify-center"
        column={column}
        label={t("modal.table1.pointName")}
      />
    ),
    cell: ({ cell }) => (
      <Body2 className="text-center">
        {cell.getValue<SearchPoint["pointName"]>() || EMPTY_DATA}
      </Body2>
    ),
  },
  {
    id: "pointType",
    accessorKey: "pointType",
    size: 100,
    header: ({ column }) => (
      <ATableColumnHeader
        className="justify-center"
        column={column}
        label={t("modal.table1.pointType")}
      />
    ),
    cell: ({ cell }) => (
      <Body2 className="text-center">
        {cell.getValue<SearchPoint["pointType"]>() || EMPTY_DATA}
      </Body2>
    ),
  },
];
export const getCurrentPointColumns = ({
  t,
  isRestoreFlg,
  checkedPointIds,
  isAllChecked,
  onCheckAll,
  onCheckPoint,
}: {
  t: (key: string) => string;
  isRestoreFlg: boolean;
  checkedPointIds: string[];
  isAllChecked: boolean;
  onCheckAll: (checked: boolean) => void;
  onCheckPoint: (pointId: string, checked: boolean) => void;
}): ColumnDef<SurveillanceControlPoint>[] => {
  const fmt = (time: string) => (isRestoreFlg || !time ? EMPTY_DATA : `${time}${t("modal.min")}`);

  return [
    {
      id: "select",
      size: 40,
      header: () => (
        <div className="flex items-center justify-center">
          <ACheckbox checked={isAllChecked} onCheckedChange={(v) => onCheckAll(!!v)} />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <ACheckbox
            disabled={row.original.ctlPointAuth === "0"}
            checked={checkedPointIds.includes(row.original.ctlPointId)}
            onCheckedChange={(v) => onCheckPoint(row.original.ctlPointId, !!v)}
          />
        </div>
      ),
    },
    {
      id: "ctlPointId",
      accessorKey: "ctlPointId",
      size: 100,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t("modal.table0.id")}
        />
      ),
      cell: ({ cell }) => (
        <Body2 className="text-center">
          {cell.getValue<SurveillanceControlPoint["ctlPointId"]>() || EMPTY_DATA}
        </Body2>
      ),
    },

    {
      id: "ctlPointName",
      accessorKey: "ctlPointName",
      size: 160,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t("modal.table0.pointName")}
        />
      ),
      cell: ({ cell }) => (
        <Body2 className="text-center">
          {cell.getValue<SurveillanceControlPoint["ctlPointName"]>() || EMPTY_DATA}
        </Body2>
      ),
    },

    {
      id: "ctlPointType",
      accessorKey: "ctlPointType",
      size: 100,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t("modal.table0.pointType")}
        />
      ),
      cell: ({ cell }) => (
        <Body2 className="text-center">
          {cell.getValue<SurveillanceControlPoint["ctlPointType"]>() || EMPTY_DATA}
        </Body2>
      ),
    },

    {
      id: "ctlPointValue",
      accessorKey: "ctlPointValue",
      size: 100,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t("modal.table0.pointValue")}
        />
      ),
      cell: ({ cell }) => (
        <Body2 className="text-center">
          {cell.getValue<SurveillanceControlPoint["ctlPointValue"]>() || EMPTY_DATA}
        </Body2>
      ),
    },

    {
      id: "ctlKeepTime",
      accessorKey: "ctlKeepTime",
      size: 100,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t("modal.table0.keepTime")}
        />
      ),
      cell: ({ row }) => <Body2 className="text-center">{fmt(row.original.ctlKeepTime)}</Body2>,
    },
    {
      id: "ctlLimitTime",
      accessorKey: "ctlLimitTime",
      size: 100,
      header: ({ column }) => (
        <ATableColumnHeader
          className="justify-center"
          column={column}
          label={t("modal.table0.limitTime")}
        />
      ),
      cell: ({ row }) => <Body2 className="text-center">{fmt(row.original.ctlLimitTime)}</Body2>,
    },
  ];
};
