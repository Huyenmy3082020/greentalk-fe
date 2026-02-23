import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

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
import { notification } from "@/lib/notification";
import { useDemandPointsSelectQuery, usePointGroupQuery } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";
import { DayRadioValue, type DemandPointSelect, type MenuIdType } from "@/types";

interface Props {
  isSelectDate?: boolean;
  demandType: MenuIdType;
  maxPointSelected: number;
  onAddPoint: (point: DemandPointSelect) => boolean;
  isCheckUnit?: boolean;
}
export const MPointAvailableTable = ({
  isSelectDate,
  demandType,
  maxPointSelected,
  onAddPoint,
  isCheckUnit,
}: Props) => {
  const { t } = useTranslation("point-select-popup");

  const {
    selectedPoints,
    selectedDate,
    radioValue,
    groupId,
    setSelectedDate,
    setRadioValue,
    setGroupId,
  } = usePointSelectStore(
    useShallow((state) => ({
      selectedPoints: state.selectedPoints,
      selectedDate: state.selectedDate,
      radioValue: state.radioValue,
      setSelectedDate: state.setSelectedDate,
      setRadioValue: state.setRadioValue,
      groupId: state.groupId,
      setGroupId: state.setGroupId,
    })),
  );

  const { data: pointGroupData, isLoading: isPointGroupLoading } = usePointGroupQuery();
  const { data: demandPointData, isLoading: isDemandPointLoading } = useDemandPointsSelectQuery({
    queryParams: { demandType, groupId, date: selectedDate },
  });

  const selectedPointIds = React.useMemo(() => {
    if (selectedPoints.length === 0) return new Set([]);
    return new Set(selectedPoints.map((p) => p.pointId));
  }, [selectedPoints]);

  const handleGroupChange = (value: string) => {
    setGroupId(value ? Number(value) : undefined);
  };

  const handleChangeRadio = (value: string) => {
    setRadioValue(value);
    if (value === DayRadioValue.TODAY) {
      setSelectedDate(undefined);
    }
  };

  const handleChangeDate = (date: Date | undefined) => {
    setRadioValue(DayRadioValue.SPECIFIED);
    if (date) {
      setSelectedDate(date);
    }
  };

  const handleAddPoint = React.useCallback(
    (row: Row<DemandPointSelect>) => {
      if (selectedPoints.length >= maxPointSelected) {
        notification.error(t("maxPointSelected", { number: maxPointSelected }));
        return;
      }

      const currentPoint = row.original;

      if (isCheckUnit) {
        const firstUnit = currentPoint.unitName;
        const allSameUnit = selectedPoints.every((p) => p.unitName === firstUnit);
        if (!allSameUnit) {
          notification.error(t("sameUnit"));
          return;
        }
      }
      onAddPoint(currentPoint);
    },
    [t, maxPointSelected, selectedPoints, onAddPoint, isCheckUnit],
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
    initialState: {
      columnVisibility: {
        unitName: !!isCheckUnit,
      },
    },
  });

  return (
    <Card className="py-4 gap-4 flex-1">
      <CardContent className="px-0 h-[500px] overflow-auto">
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
              value={groupId}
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
                  selected={selectedDate}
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
