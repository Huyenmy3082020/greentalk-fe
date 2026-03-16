import React from "react";

import { getOSurveillanceTermRegisteredColumns } from "./o-surveillance-term-registered-columns";

import type { SurveillanceTerm } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

export const OSurveillanceTermRegisteredTable = () => {
  const columns = React.useMemo<ColumnDef<SurveillanceTerm>[]>(
    () => getOSurveillanceTermRegisteredColumns(),
    [],
  );

  const { table } = useTable<SurveillanceTerm>({
    data: [],
    columns,
    pageCount: 1,
    getRowId: (_, index) => `alert-${index}`,
    shallow: false,
    clearOnDefault: true,
  });
  return (
    <div className="space-y-2">
      <H6>登録済み監視期間一覧</H6>
      <ATable table={table} />
      <div className="flex gap-2 items-center">
        <AButton>制御設定</AButton>
        <AButton>期間変更</AButton>
        <AButton>編集</AButton>
        <AButton variant="destructive">編集</AButton>
      </div>
    </div>
  );
};
