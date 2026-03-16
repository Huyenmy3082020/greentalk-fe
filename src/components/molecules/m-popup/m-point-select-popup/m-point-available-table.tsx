import { isSameDay } from "date-fns";
import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { getPointSelectPopupColumns } from "./m-point-select-columns";
import { getSelectedPointRowKey } from "./m-point-select-popup.helper";

import type { ColumnDef, Row } from "@tanstack/react-table";

import { ADatePicker } from "@/components/atoms/a-date-picker/a-date-picker";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { ATable } from "@/components/atoms/a-table";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { useTable } from "@/hooks/use-table";
import { EMPTY_DATA } from "@/lib/constants";
import { notification } from "@/lib/notification";
import { useDemandPointsSelectQuery, usePointGroupQuery } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";
import {
  DayRadioValue,
  type DemandPointSelect,
  type MenuIdType,
  type SortPointType,
} from "@/types";

interface Props {
  isSelectDate?: boolean;
  demandType: MenuIdType;
  maxPointSelected: number;
  onAddPoint: (point: DemandPointSelect, sortType?: SortPointType) => boolean;
  isCheckUnit?: boolean;
  sortType?: SortPointType;
}
export const MPointAvailableTable = ({
  isSelectDate,
  demandType,
  maxPointSelected,
  onAddPoint,
  isCheckUnit,
  sortType = "string",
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
      onAddPoint(currentPoint, sortType);
    },
    [t, sortType, maxPointSelected, selectedPoints, onAddPoint, isCheckUnit],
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
    if (!isSelectDate) {
      const selectedPointIds = new Set(selectedPoints?.map((p) => p?.pointId));
      return demandPointData.filter((p) => !selectedPointIds.has(p.pointId));
    }
    return demandPointData.filter((demandPoint) => {
      return !selectedPoints?.some((selectedPoint) => {
        if (selectedPoint.pointId !== demandPoint.pointId) return false;
        if (!selectedPoint.date || !demandPoint.date) return false;
        return isSameDay(new Date(selectedPoint.date), new Date(demandPoint.date));
      });
    });
  }, [isSelectDate, demandPointData, selectedPoints]);

  const { table } = useTable({
    data: availablePoints ?? [],
    columns,
    pageCount: 1,
    initialState: {
      columnVisibility: {
        unitName: !!isCheckUnit,
        date: !!isSelectDate,
      },
    },
    getRowId: getSelectedPointRowKey,
    throttleMs: Infinity,
    queryKeys: {
      sort: "point-available",
    },
  });

  return (
    <Card className="py-4 gap-4 flex-1">
      <CardContent className="px-0 h-96 overflow-auto">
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
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div className="flex-1 flex flex-wrap justify-between gap-2">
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
                  disabledDay={{
                    after: new Date(),
                  }}
                />
              </div>
            )}
          </div>
        </ATable>
      </CardContent>
    </Card>
  );
};
