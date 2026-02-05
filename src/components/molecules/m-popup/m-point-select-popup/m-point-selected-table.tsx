import React from "react";
import { useTranslation } from "react-i18next";

import { getPointSelectPopupColumns } from "./m-point-select-columns";

import type { DemandPointSelect } from "@/types";
import type { ColumnDef, Row } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { useTable } from "@/hooks";
import { cn } from "@/lib/utils";

interface Props {
  isFavorite?: boolean;
  selectedPoints: DemandPointSelect[];
  onRemovePoint: (pointId: number) => void;
}
export const MPointSelectedTable = ({ isFavorite, selectedPoints, onRemovePoint }: Props) => {
  const { t } = useTranslation("point-select-popup");

  const handleDeletePoint = React.useCallback(
    (row: Row<DemandPointSelect>) => {
      const currentPoint = row.original;
      onRemovePoint(currentPoint?.pointId);
    },
    [onRemovePoint],
  );

  const columns = React.useMemo<ColumnDef<DemandPointSelect>[]>(
    () => getPointSelectPopupColumns({ t, mode: "Delete", onActionRow: handleDeletePoint }),
    [t, handleDeletePoint],
  );
  const { table } = useTable({
    data: selectedPoints,
    columns,
    pageCount: 1,
  });

  return (
    <Card className="py-4 flex-1 relative">
      <Body2 className="absolute bg-card -top-2.5 left-6 text-secondary-foreground px-2">
        {t("selectedPoints")}
      </Body2>
      <CardContent className="px-0">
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
            >
              {t("favoritePoints")}
            </AButton>
          </div>
        </ATable>
      </CardContent>
    </Card>
  );
};
