import React from "react";
import { useTranslation } from "react-i18next";

import { getPointSelectPopupColumns } from "./m-point-select-columns";

import type { ColumnDef, Row } from "@tanstack/react-table";

import { ADatePicker } from "@/components/atoms/a-date-picker";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { useTable } from "@/hooks";
import { EMPTY_DATA } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers";
import { useDemandPointsSelectQuery, usePointGroupQuery } from "@/services/hooks";
import {
  DayRadioValue,
  type DemandPointSelect,
  type DemandPointSelectQueryParams,
  type MenuIdType,
} from "@/types";

interface Props {
  isSelectDate?: boolean;
  demandType: MenuIdType;
  selectedPointIds: Set<number>;
  onAddPoint: (point: DemandPointSelect) => boolean;
}
export const MPointAvailableTable = ({
  isSelectDate,
  demandType,
  selectedPointIds,
  onAddPoint,
}: Props) => {
  const { t } = useTranslation("point-select-popup");

  const [queryParams, setQueryParams] = React.useState<DemandPointSelectQueryParams>({
    demandType,
  });

  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [radioValue, setRadioValue] = React.useState<string>(DayRadioValue.TODAY);

  const { data: pointGroupData, isLoading: isPointGroupLoading } = usePointGroupQuery();
  const { data: demandPointData, isLoading: isDemandPointLoading } = useDemandPointsSelectQuery({
    queryParams: { ...queryParams, date: queryParams.date },
  });

  const handleGroupChange = (value: string) => {
    setQueryParams((prev) => ({ ...prev, groupId: value ? Number(value) : undefined }));
  };

  const handleChangeRadio = (value: string) => {
    setRadioValue(value);
    if (value === DayRadioValue.TODAY) {
      setDate(undefined);
      setQueryParams((prev) => ({
        ...prev,
        date: undefined,
      }));
    }
  };

  const handleChangeDate = (date: Date | undefined) => {
    setRadioValue(DayRadioValue.SPECIFIED);
    if (date) {
      setDate(date);
      setQueryParams((prev) => ({
        ...prev,
        date: formatDateTime(date, "API_WITH_TIME"),
      }));
    }
  };

  const handleAddPoint = React.useCallback(
    (row: Row<DemandPointSelect>) => {
      const currentPoint = row.original;
      onAddPoint(currentPoint);
    },
    [onAddPoint],
  );

  const columns = React.useMemo<ColumnDef<DemandPointSelect>[]>(
    () => getPointSelectPopupColumns({ t, mode: "Add", onActionRow: handleAddPoint }),
    [t, handleAddPoint],
  );

  const pointGroupOptions = React.useMemo(() => {
    if (!pointGroupData || pointGroupData.length === 0) return [];
    return pointGroupData.map((pointGroup) => ({
      value: String(pointGroup?.id ?? ""),
      label: String(pointGroup?.name ?? EMPTY_DATA),
    }));
  }, [pointGroupData]);

  const availablePoints = React.useMemo(() => {
    if (!demandPointData) return [];
    return demandPointData.filter((p) => !selectedPointIds.has(p.pointId));
  }, [demandPointData, selectedPointIds]);

  const { table } = useTable({
    data: availablePoints ?? [],
    columns,
    pageCount: 1,
  });

  return (
    <Card className="py-4 gap-4 flex-1">
      <CardContent className="px-0">
        <ATable
          table={table}
          isLoading={isPointGroupLoading || isDemandPointLoading}
          classNames={{
            container: "shadow-none",
          }}
        >
          <div className="px-4 space-y-4">
            <ASelect
              clearable
              id="groupId"
              label={t("group")}
              placeholder={t("group")}
              options={pointGroupOptions}
              disabled={isPointGroupLoading}
              value={queryParams?.groupId}
              onChange={handleGroupChange}
            />
            {isSelectDate && (
              <div className="flex justify-between items-center gap-3">
                <div className="flex flex-wrap gap-2">
                  <Subtitle1>{t("dateAndTime")}</Subtitle1>
                  <ARadioGroup
                    size="sm"
                    value={radioValue}
                    onValueChange={handleChangeRadio}
                    variant="horizontal"
                    items={[
                      {
                        id: "1",
                        value: DayRadioValue.TODAY,
                        label: t("today"),
                      },
                      {
                        id: "2",
                        value: DayRadioValue.SPECIFIED,
                        label: t("dateSpecification"),
                      },
                    ]}
                  />
                </div>
                <ADatePicker
                  label={t("dateSpecification")}
                  selected={date}
                  onSelect={handleChangeDate}
                  className="h-11"
                />
              </div>
            )}
          </div>
        </ATable>
      </CardContent>
    </Card>
  );
};
