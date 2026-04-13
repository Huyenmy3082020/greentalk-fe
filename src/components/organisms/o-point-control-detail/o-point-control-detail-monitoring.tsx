import React from "react";
import { useTranslation } from "react-i18next";

import type { ControlMonitoringRow, ControlMonitoringSetting } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ALoading } from "@/components/atoms/a-loading";
import { ATable, ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2, H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";
import { EMPTY_DATA } from "@/lib/constants";

interface OPointControlDetailMonitoringProps {
  data: ControlMonitoringSetting[];
  surveillanceType: number;
  isLoading: boolean;
}

/**
 * Description: Builds time column (col1) shared across all surveillance types.
 * @param {string} headerLabel - The header label from backend.
 * @returns {ColumnDef<ControlMonitoringRow>} - Time range column definition.
 */

const buildTimeColumn = (headerLabel: string, t: TFunction): ColumnDef<ControlMonitoringRow> => ({
  id: "timeRange",
  minSize: 160,
  header: ({ column }) => <ATableColumnHeader column={column} label={t(headerLabel)} />,
  cell: ({ row }) => (
    <Body2 className="text-foreground">
      {row.original.timeStart && row.original.timeEnd
        ? `${row.original.timeStart}～${row.original.timeEnd}`
        : EMPTY_DATA}
    </Body2>
  ),
  enableColumnFilter: false,
  enableSorting: false,
  enableHiding: false,
});

/**
 * Description: Builds a single-value data column.
 * @param {string} id - Unique column id.
 * @param {string} headerLabel - The header label from backend.
 * @param {keyof ControlMonitoringRow} field - The data field to display.
 * @returns {ColumnDef<ControlMonitoringRow>} - Single-value column definition.
 */
const buildSingleValueColumn = (
  id: string,
  headerLabel: string,
  field: keyof ControlMonitoringRow,
  t: TFunction,
  isRecovery?: boolean,
  isType?: boolean,
): ColumnDef<ControlMonitoringRow> => ({
  id,
  minSize: 100,
  header: ({ column }) => (
    <ATableColumnHeader
      column={column}
      label={t(headerLabel)}
      subLabel={
        isType
          ? undefined
          : isRecovery
            ? t("control.surveillance.recovery")
            : t("control.surveillance.active")
      }
    />
  ),
  cell: ({ row }) => <Body2 className="text-foreground">{row.original[field] || EMPTY_DATA}</Body2>,
  enableColumnFilter: false,
});

/**
 * Description: Builds a concatenated-value data column (value / restorationValue).
 * @param {string} id - Unique column id.
 * @param {string} headerLabel - The header label from backend.
 * @param {keyof ControlMonitoringRow} valueField - The alert value field.
 * @param {keyof ControlMonitoringRow} restorationField - The restoration value field.
 * @returns {ColumnDef<ControlMonitoringRow>} - Concatenated column definition.
 */
const buildConcatenatedColumn = (
  id: string,
  headerLabel: string,
  valueField: keyof ControlMonitoringRow,
  restorationField: keyof ControlMonitoringRow,
  t: TFunction,
  isJapanese?: boolean,
): ColumnDef<ControlMonitoringRow> => ({
  id,
  minSize: 100,
  header: ({ column }) => (
    <ATableColumnHeader
      column={column}
      subLabel={isJapanese ? t("control.surveillance.demand.subDemand") : t(headerLabel)}
      label={isJapanese ? t(headerLabel) : t("control.surveillance.demand.subDemand")}
    />
  ),
  cell: ({ row }) => {
    const val = row.original[valueField];
    const rest = row.original[restorationField];
    const display = val || rest ? `${val || EMPTY_DATA} / ${rest || EMPTY_DATA}` : EMPTY_DATA;
    return <Body2 className="text-foreground">{display}</Body2>;
  },
  enableColumnFilter: false,
});

/**
 * Description: Section 2 — Monitoring Control Information table (監視制御情報).
 * Renders dynamic columns based on surveillanceType:
 * - Type 1 (Threshold): 5 columns with direct field mapping
 * - Type 2 (Demand): 5 columns with concatenated value/restoration pairs
 * - Type 3/4 (Schedule/Cycle): 3 columns
 * @param {OPointControlDetailMonitoringProps} props - Component props.
 * @returns {JSX.Element} - The rendered monitoring control information table.
 */
export const OPointControlDetailMonitoring = ({
  data,
  surveillanceType,
  isLoading,
}: OPointControlDetailMonitoringProps) => {
  const { t, i18n } = useTranslation("control-detail");
  const isJapanese = i18n.resolvedLanguage?.startsWith("ja");

  const currentDate = React.useMemo(() => {
    const today = new Date();
    return `${String(today.getMonth() + 1).padStart(2, "0")}/${String(today.getDate()).padStart(2, "0")}`;
  }, []);

  const hasData = data.length > 0;
  const dataHeader = hasData ? data[0].header : null;
  const dataRows = hasData ? data[0].surveillanceList : [];
  const columns = React.useMemo<ColumnDef<ControlMonitoringRow>[]>(() => {
    const result: ColumnDef<ControlMonitoringRow>[] = [];

    if (!dataHeader?.col1) return result;
    result.push(buildTimeColumn(dataHeader.col1, t));

    if (surveillanceType === 1) {
      /** Type 1 - Threshold: 5 columns, each maps to a single field */
      if (dataHeader.col2)
        result.push(buildSingleValueColumn("col2", dataHeader.col2, "alertValue1", t, false));
      if (dataHeader.col3)
        result.push(
          buildSingleValueColumn("col3", dataHeader.col3, "alertRestorationValue1", t, false),
        );
      if (dataHeader.col4)
        result.push(buildSingleValueColumn("col4", dataHeader.col4, "alertValue2", t, true));
      if (dataHeader.col5)
        result.push(
          buildSingleValueColumn("col5", dataHeader.col5, "alertRestorationValue2", t, true),
        );
    } else if (surveillanceType === 2) {
      /** Type 2 - Demand: 5 columns, each concatenates value / restoration */
      if (dataHeader.col2)
        result.push(
          buildConcatenatedColumn(
            "col2",
            dataHeader.col2,
            "alertValue1",
            "alertRestorationValue1",
            t,
            isJapanese,
          ),
        );
      if (dataHeader.col3)
        result.push(
          buildConcatenatedColumn(
            "col3",
            dataHeader.col3,
            "alertValue2",
            "alertRestorationValue2",
            t,
            isJapanese,
          ),
        );
      if (dataHeader.col4)
        result.push(
          buildConcatenatedColumn(
            "col4",
            dataHeader.col4,
            "alertValue3",
            "alertRestorationValue3",
            t,
            isJapanese,
          ),
        );
      if (dataHeader.col5)
        result.push(
          buildConcatenatedColumn(
            "col5",
            dataHeader.col5,
            "alertValue4",
            "alertRestorationValue4",
            t,
            isJapanese,
          ),
        );
    } else {
      /** Type 3/4 - Schedule/Cycle: 3 columns */
      if (dataHeader.col2)
        result.push(buildSingleValueColumn("col2", dataHeader.col2, "alertValue1", t, true, true));
      if (dataHeader.col3)
        result.push(
          buildSingleValueColumn("col3", dataHeader.col3, "alertRestorationValue1", t, true, true),
        );
    }

    return result;
  }, [dataHeader, surveillanceType, t, isJapanese]);

  const { table } = useTable<ControlMonitoringRow>({
    data: dataRows,
    columns,
    pageCount: 1,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  return (
    <div className="flex flex-1 flex-col gap-2 max-h-[260px] h-full min-h-0">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <H6 className="text-slate-900">{t("monitoring.title")}</H6>
        <H6 className="text-slate-900">{currentDate}</H6>
      </div>

      {hasData ? (
        <ATable
          table={table}
          withPagination={false}
          isLoading={isLoading}
          classNames={{ container: "min-h-0 3xl:min-h-0 flex-1" }}
          noDataText={t("monitoring.empty")}
        />
      ) : isLoading ? (
        <div className="flex items-center justify-center" style={{ height: 250 }}>
          <ALoading className="size-8" />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-2xl bg-white p-8">
          <Body2 className="text-secondary-foreground">{t("monitoring.empty")}</Body2>
        </div>
      )}
    </div>
  );
};
