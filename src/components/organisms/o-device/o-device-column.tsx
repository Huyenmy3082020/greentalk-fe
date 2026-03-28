import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";

import type { Device } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ATableColumnHeader, type ATableRowsAction } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl, TABLE_CONFIG } from "@/lib/configs";

interface GetODeviceTableColumnProps {
  t: TFunction;
  setRowsAction: (rowsAction: ATableRowsAction<Device>) => void;
  canViewDeviceView: boolean;
}
export function getODeviceTableColumn({
  t,
  setRowsAction,
  canViewDeviceView,
}: GetODeviceTableColumnProps): ColumnDef<Device>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <ACheckbox
          disabled={!canViewDeviceView}
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5 size-5 border-[1.5px] "
        />
      ),
      cell: ({ row }) => (
        <ACheckbox
          disabled={!canViewDeviceView}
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
      minSize: 120,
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
          <div className="flex items-center gap-4">
            <Body2 className="truncate flex-1">{deviceName}</Body2>

            {canViewDeviceView && (
              <Link
                to={serializeUrl(ROUTES.DASHBOARD.UTILITY.DEVICE_EDIT, {
                  did: String(deviceId),
                })}
              >
                <SquarePenIcon className="size-5 text-primary shrink-0" />
              </Link>
            )}
          </div>
        );
      },
    },

    {
      accessorKey: "deviceMakerName",
      minSize: 160,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("makerName")} />,
      cell: ({ row }) => <Body2>{row.original.deviceMakerName || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "deviceProductName",
      minSize: 400,
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("deviceProductName")}
          subLabel={t("subDeviceProductName")}
        />
      ),
      cell: ({ row }) => {
        return (
          <>
            <Body2>{row.original.deviceProductName || TABLE_CONFIG.cellEmpty}</Body2>
            <Body2>
              {row.original.deviceModelNumber
                ? `(${row.original.deviceModelNumber})`
                : `(${TABLE_CONFIG.cellEmpty})`}
            </Body2>
          </>
        );
      },
    },

    {
      accessorKey: "deviceSetting",
      minSize: 400,
      enableSorting: false,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceSetting")} />,
      cell: ({ row }) => {
        const { deviceSetting1, deviceSetting2, deviceSetting3 } = row.original;

        const settings = [deviceSetting1, deviceSetting2, deviceSetting3].filter(
          (item) => item !== null && item !== "",
        );

        if (settings.length === 0) {
          return <Body2>{TABLE_CONFIG.cellEmpty}</Body2>;
        }

        return (
          <>
            {settings.map((item, index) => (
              <Body2 key={index} className="whitespace-pre-line">
                {item}
              </Body2>
            ))}
          </>
        );
      },
    },

    {
      accessorKey: "deviceParentName",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceParentName")} />,
      cell: ({ row }) => <Body2>{row.original.deviceParentName || TABLE_CONFIG.cellEmpty}</Body2>,
    },

    {
      accessorKey: "deviceSettingSize",
      maxSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("deviceSettingSize")} />,
      cell: ({ row }) => <Body2>{row.original.deviceSettingSize}</Body2>,
    },

    {
      accessorKey: "pointSettingSize",
      maxSize: 200,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointSettingSize")} />,
      cell: ({ row }) => <Body2>{row.original.pointSettingSize}</Body2>,
    },

    ...(canViewDeviceView
      ? [
          {
            id: "actions",
            accessorKey: "actions",
            header: () => null,
            enableColumnFilter: false,
            enableHiding: false,
            maxSize: 64,
            cell: ({ row }) => {
              return (
                <div className="flex items-center justify-end">
                  <AButton
                    variant="ghost"
                    size="icon-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRowsAction({ rows: [row], variant: "delete" });
                    }}
                  >
                    <Trash2Icon className="size-5 text-red-500" />
                  </AButton>
                </div>
              );
            },
          } as ColumnDef<Device>,
        ]
      : []),
  ];
}
