import React from "react";
import { useTranslation } from "react-i18next";

import { getPointSelectPopupColumns } from "./m-point-select-columns";

import type { PointInfo } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { useTable } from "@/hooks";

export const MPointSelectedTable = () => {
  const { t } = useTranslation("point-select-popup");

  const columns = React.useMemo<ColumnDef<PointInfo>[]>(
    () => getPointSelectPopupColumns({ t, mode: "Delete" }),
    [t],
  );
  const { table } = useTable({
    columns,
    data: [],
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
          <div className="px-4 h-[54px]">
            <AButton variant="outline" className="border-primary text-primary float-right">
              {t("favoritePoints")}
            </AButton>
          </div>
        </ATable>
      </CardContent>
    </Card>
  );
};
