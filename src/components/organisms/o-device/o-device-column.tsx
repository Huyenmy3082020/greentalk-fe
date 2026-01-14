import { SquarePenIcon } from "lucide-react";
import { Link } from "react-router";

import type { DeviceList } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";

interface GetODeviceTableColumnProps {
  t: TFunction;
}

export function getODeviceTableColumn({ t }: GetODeviceTableColumnProps): ColumnDef<DeviceList>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <ACheckbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5 size-5 border-[1.5px]"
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
      enableSorting: false,
      enableHiding: false,
      maxSize: 56,
    },

    {
      accessorKey: "deviceId",
      minSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceId")} />,
      cell: ({ row }) => <Body2>{row.original.deviceId || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "deviceName",
      minSize: 260,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceName")} />,
      cell: ({ row }) => {
        const { deviceId, deviceName } = row.original;
        return (
          <div className="flex justify-between items-center gap-2">
            <Body2 className="truncate">{deviceName}</Body2>
            <Link
              to={serializeUrl(ROUTES.DASHBOARD.UTILITY.DEVICE_EDIT, {
                did: deviceId,
              })}
            >
              <SquarePenIcon className="size-5 text-primary" />
            </Link>
          </div>
        );
      },
    },

    {
      accessorKey: "makerName",
      minSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("makerName")} />,
      cell: ({ row }) => <Body2>{row.original.makerName || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "deviceProductName",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceProductName")} />,
      cell: ({ row }) => <Body2>{row.original.deviceProductName || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "deviceSetting",
      minSize: 300,
      enableSorting: false,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceSetting")} />,
      cell: ({ row }) => (
        <Body2 className="whitespace-pre-line">
          {row.original.deviceSetting || TABLE_CONFIG.cellEmpty}
        </Body2>
      ),
    },

    {
      accessorKey: "deviceParentName",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceParentName")} />,
      cell: ({ row }) => <Body2>{row.original.deviceParentName || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "deviceSettingSize",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceSettingSize")} />,
      cell: ({ row }) => <Body2>{row.original.deviceSettingSize}</Body2>,
    },

    {
      accessorKey: "pointSettingSize",
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointSettingSize")} />,
      cell: ({ row }) => <Body2>{row.original.pointSettingSize}</Body2>,
    },
  ];
}
