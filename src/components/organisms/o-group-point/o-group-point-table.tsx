import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupToolbarActions } from "./o-group-point-action";
import { getOPointGroupTableColumn } from "./o-group-point-column";
import { OGroupPointDelete } from "./o-group-point-delete";

import type { PointGroupList } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";

export const OPointGroupTable = () => {
  const { t } = useTranslation("point-group");

  const data: PointGroupList[] = [
    {
      groupId: "PG-001",
      groupKind: "ANALOG",
      groupName: "Temperature Sensors",
      notes: "Group for all temperature related analog points",
      children: [
        {
          groupId: "PG-001-1",
          groupKind: "ANALOG",
          groupName: "Room Temperature",
          notes: "Indoor temperature sensors",
        },
        {
          groupId: "PG-001-2",
          groupKind: "ANALOG",
          groupName: "Outdoor Temperature",
          notes: "Outdoor temperature sensors",
        },
      ],
    },
    {
      groupId: "PG-002",
      groupKind: "DIGITAL",
      groupName: "Digital Input Signals",
      notes: "Used for on/off status signals",
      children: [
        {
          groupId: "PG-002-1",
          groupKind: "DIGITAL",
          groupName: "Door Status",
          notes: "Door open / close signals",
        },
        {
          groupId: "PG-002-2",
          groupKind: "DIGITAL",
          groupName: "Power Status",
          notes: "Power on / off signals",
        },
      ],
    },
    {
      groupId: "PG-003",
      groupKind: "ANALOG",
      groupName: "Pressure Sensors",
      notes: "Pressure measurement points for pipeline system",
    },
    {
      groupId: "PG-004",
      groupKind: "COUNTER",
      groupName: "Pulse Counter",
      notes: "Counting pulses from flow meters",
    },
    {
      groupId: "PG-005",
      groupKind: "STATUS",
      groupName: "System Status",
      notes: "Internal system status monitoring points",
    },
  ];
  const [rowsAction, setRowsAction] = React.useState<ATableRowAction<PointGroupList> | null>(null);

  const navigate = useNavigate();
  const columns = React.useMemo<ColumnDef<PointGroupList>[]>(
    () => getOPointGroupTableColumn({ t, setRowsAction }),
    [t],
  );

  const { table } = useTable<PointGroupList>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => row.groupId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  const handeOnClick = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT);
  };
  const onApply = () => {};
  return (
    <div>
      <ATable table={table} withPagination={false}>
        <OPointGroupToolbarActions table={table} onClickCreate={handeOnClick} onApply={onApply} />
      </ATable>
      <OGroupPointDelete
        open={rowsAction?.variant === "delete"}
        onOpenChange={(open) => setRowsAction(open ? rowsAction : null)}
        groups={rowsAction?.rows ?? []}
        onSuccess={() => {
          table.resetRowSelection();
          setRowsAction(null);
        }}
      />
    </div>
  );
};
