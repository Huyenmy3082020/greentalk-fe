import React from "react";
import { useTranslation } from "react-i18next";

import { getPointSelectPopupColumns } from "./m-point-select-columns";
import { getSelectedPointRowKey } from "./m-point-select-popup.helper";

import type { DemandPointSelect, FavoritePointConfig, MenuIdType } from "@/types";
import type { ColumnDef, Row } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { useTable } from "@/hooks/use-table";
import { cn } from "@/lib/utils";
import { useGetFavoritePointConfig } from "@/services/hooks";

interface Props {
  isFavorite?: boolean;
  selectedPoints: DemandPointSelect[];
  onRemovePoint: (rowKey: string) => void;
  onAddPointsFavorite: (point: DemandPointSelect[]) => void;
  demandType: MenuIdType;
  isCheckUnit?: boolean;
  isSelectDate?: boolean;
}
export const MPointSelectedTable = ({
  demandType,
  isFavorite,
  selectedPoints,
  onRemovePoint,
  onAddPointsFavorite,
  isCheckUnit,
  isSelectDate,
}: Props) => {
  const { t } = useTranslation("point-select-popup");

  const { refetch: getPointsFavorite, isRefetching: isGetPointFavoriteLoading } =
    useGetFavoritePointConfig({
      demandType,
      options: {
        enabled: false,
      },
    });

  const handleDeletePoint = React.useCallback(
    (row: Row<DemandPointSelect>) => {
      const currentPoint = row.original;
      const rowKey = getSelectedPointRowKey(currentPoint, row.index);

      onRemovePoint(rowKey);
    },
    [onRemovePoint],
  );

  const handleGetFavoritePoint = async () => {
    const { data } = await getPointsFavorite();
    if (data) {
      const pointsFavorite: DemandPointSelect[] = data.reduce(
        (acc: DemandPointSelect[], point: FavoritePointConfig) => {
          if (point.isFavorite) {
            acc.push({
              pointId: point.pointId,
              pointName: point.pointName,
              unitName: point.unitName,
              menuItemId: point.menuItemId,
              isFavorite: point.isFavorite,
            });
          }
          return acc;
        },
        [],
      );

      onAddPointsFavorite(pointsFavorite);
    }
  };

  const columns = React.useMemo<ColumnDef<DemandPointSelect>[]>(
    () => getPointSelectPopupColumns({ t, mode: "Delete", onActionRow: handleDeletePoint }),
    [t, handleDeletePoint],
  );
  const { table } = useTable({
    data: selectedPoints,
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
      sort: "point-selected",
    },
  });

  return (
    <Card className="py-4 flex-1 relative">
      <Body2 className="absolute bg-card -top-2.5 left-6 text-secondary-foreground px-2">
        {t("selectedPoints")}
      </Body2>
      <CardContent className="px-0 h-96 overflow-auto">
        <ATable
          table={table}
          classNames={{
            container: "shadow-none",
          }}
        >
          <div className={cn("px-4 h-[54px]", !isFavorite ? "hidden" : "")}>
            <AButton
              variant="outline"
              className={cn("border-primary text-primary float-right", "hover:text-primary")}
              loading={isGetPointFavoriteLoading}
              onClick={handleGetFavoritePoint}
            >
              {t("favoritePoints")}
            </AButton>
          </div>
        </ATable>
      </CardContent>
    </Card>
  );
};
