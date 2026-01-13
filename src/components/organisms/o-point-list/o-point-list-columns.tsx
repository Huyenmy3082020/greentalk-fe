import { SquarePenIcon } from "lucide-react";
import { generatePath, Link } from "react-router";

import type { Point } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { APopupWindow } from "@/components/atoms/a-popup";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { TABLE_CONFIG } from "@/lib/configs/table";
import { serializeUrl } from "@/lib/search-params";
import { cn } from "@/lib/utils";

interface GetOListTableColumnProps {
  t: TFunction;
}

export function getOPointListTableColumn({ t }: GetOListTableColumnProps): ColumnDef<Point>[] {
  return [
    {
      id: "pointName",
      accessorKey: "pointName",
      minSize: 270,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointName")} />,
      cell: ({ row }) => {
        const pointName = row.original.pointName;
        const pointId = row.original.pointId;
        const pointType = row.original.pointType;

        return (
          <div className="flex justify-between items-center gap-2">
            <Body2 className="truncate">{pointName}</Body2>
            {pointType !== "unknown" && (
              <Link
                to={generatePath(ROUTES.DASHBOARD.LIST.POINT_LIST_DETAIL, {
                  pointId: pointId,
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </Link>
            )}
          </div>
        );
      },
      meta: {
        label: "list:pointName",
        variant: "text",
      },
      enableColumnFilter: true,
      enableHiding: false,
    },
    {
      accessorKey: "pointType",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointType")} />,
      enableColumnFilter: true,
      enableHiding: false,
      minSize: 124,
      cell: ({ row }) => {
        const pointType = row.original.pointType;
        const isUnknown = pointType === "不明" || pointType === "unknown";

        return (
          <Body2 className={isUnknown ? "text-alarm-4 font-bold" : undefined}>
            {pointType ?? TABLE_CONFIG.cellEmpty}
          </Body2>
        );
      },
    },
    {
      id: "pointStatus",
      accessorKey: "pointStatus",
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("pointStatus")}
          subLabel={t("subPointStatus")}
        />
      ),
      enableColumnFilter: true,
      enableHiding: false,
      minSize: 148,
      cell: ({ row }) => {
        const pointStatusDi1 = row.original.pointStatusDi1;
        const pointStatusDi2 = row.original.pointStatusDi2;
        const pointStatusDo = row.original.pointStatusDo;
        const statusControlSettingUrl = row.original.statusControlSettingUrl;
        const id = row.original.pointId;
        const type = row.original.pointType;

        // Build status display
        const statusDisplay: React.ReactNode[] = [];

        // Di status (Di1 and/or Di2)
        if (pointStatusDi1?.[0] || pointStatusDi2?.[0]) {
          const diParts: React.ReactNode[] = [];

          if (pointStatusDi1?.[0]) {
            diParts.push(
              <span key="di1" style={{ color: pointStatusDi1[1] || undefined }}>
                {pointStatusDi1[0]}
              </span>,
            );
          }

          if (pointStatusDi2?.[0]) {
            if (diParts.length > 0) diParts.push(<span key="sep1">/</span>);
            diParts.push(
              <span key="di2" style={{ color: pointStatusDi2[1] || undefined }}>
                {pointStatusDi2[0]}
              </span>,
            );
          }

          statusDisplay.push(<div key="di">Di:{diParts}</div>);
        }

        // Do status
        if (pointStatusDo?.[0]) {
          statusDisplay.push(
            <div key="do">
              Do:
              <span style={{ color: pointStatusDo[1] || undefined }}>{pointStatusDo[0]}</span>
            </div>,
          );
        }

        // Nếu không có status nào
        if (statusDisplay.length === 0) {
          statusDisplay.push(
            <span key="empty" className="text-alarm-4 font-bold">
              {t("communicationError")}
            </span>,
          );
        }

        return (
          <div className="flex justify-between items-center gap-2">
            <Body2>{statusDisplay}</Body2>
            {/* Nếu có URL thì wrap bằng link/button để popup  */}
            {statusControlSettingUrl && (
              <APopupWindow
                variant="ghost"
                className="hover:bg-transparent"
                url={serializeUrl(ROUTES.DASHBOARD.CONTROL.SETTINGS_POPUP, {
                  id,
                  type,
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </APopupWindow>
            )}
          </div>
        );
      },
    },
    {
      id: "pulseValue",
      minSize: 180,
      accessorKey: "pulseValue",
      enableColumnFilter: true,
      enableHiding: false,
      header: ({ column }) => (
        <ATableColumnHeader column={column} label={t("pulseValue")} subLabel={t("subPulseValue")} />
      ),
      cell: ({ row }) => {
        const pulseValue = row.original.pulseValue;
        const pulseDeviceValue = row.original.pulseDeviceValue;

        if (!pulseValue && !pulseDeviceValue) {
          return TABLE_CONFIG.cellEmpty;
        }

        // Hiển thị pulse device value với màu sắc
        let deviceValueDisplay = null;
        if (pulseDeviceValue) {
          const numValue = parseFloat(pulseDeviceValue);
          let colorClass = "";
          let displayValue = pulseDeviceValue;

          if (!isNaN(numValue)) {
            if (numValue >= 0) {
              displayValue = "+" + pulseDeviceValue;
              if (numValue > 0) {
                colorClass = "text-alarm-4"; // Đỏ cho giá trị dương
              }
            } else {
              colorClass = "text-blue-500"; // Xanh cho giá trị âm
            }
          }

          deviceValueDisplay = <span className={cn(colorClass)}>{`(${displayValue})`}</span>;
        }

        return (
          <div>
            <Body2>{pulseValue}</Body2>
            <Body2>{deviceValueDisplay}</Body2>
          </div>
        );
      },
    },
    {
      accessorKey: "analogValue",
      minSize: 180,
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("analogValue")}
          subLabel={t("subAnalogValue")}
        />
      ),
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const analogValue = row.original.analogValue;
        const analogControlSettingUrl = row.original.analogControlSettingUrl;
        const id = row.original.pointId;
        const type = row.original.pointType;

        if (!analogValue) return TABLE_CONFIG.cellEmpty;
        return (
          <div className="flex justify-between items-center gap-2 ">
            <Body2>{analogValue}</Body2>
            {/* Nếu có URL thì wrap bằng link/button để popup */}
            {analogControlSettingUrl && (
              <APopupWindow
                variant="ghost"
                className="hover:bg-transparent"
                url={serializeUrl(ROUTES.DASHBOARD.CONTROL.SETTINGS_POPUP, {
                  id,
                  type,
                })}
              >
                <SquarePenIcon className="size-5 text-primary" />
              </APopupWindow>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "operationLock",
      minSize: 180,
      header: ({ column }) => (
        <ATableColumnHeader
          column={column}
          label={t("operationLock")}
          subLabel={t("subOperationLock")}
        />
      ),
      enableColumnFilter: true,
      enableHiding: false,
      cell: ({ row }) => {
        const operationLock = row.original.operationLock;
        if (!operationLock || !operationLock[0]) return TABLE_CONFIG.cellEmpty;

        // Hiển thị giá trị từ array
        return operationLock[0];
      },
    },
    {
      accessorKey: "pointSecession",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("pointSecession")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const pointSecession = row.original.pointSecession;
        if (!pointSecession || !pointSecession[0]) return TABLE_CONFIG.cellEmpty;

        // Hiển thị giá trị từ array
        return pointSecession[0];
      },
    },
    {
      accessorKey: "alert",
      minSize: 140,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("alert")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const alert = row.original.alert;
        if (!alert || !alert[0]) return TABLE_CONFIG.cellEmpty;

        const [text, textColor, backgroundColor] = alert;

        return (
          <Body2
            style={{
              color: backgroundColor || textColor,
            }}
            className="font-bold"
          >
            {text}
          </Body2>
        );
      },
    },
    {
      accessorKey: "lastUpdate",
      minSize: 220,
      header: ({ column }) => <ATableColumnHeader column={column} label={t("lastUpdate")} />,
      enableColumnFilter: false,
      enableHiding: false,
      cell: ({ row }) => {
        const lastUpdate = row.original.lastUpdate;
        if (!lastUpdate) return TABLE_CONFIG.cellEmpty;

        // Có thể parse date nếu cần format lại
        return lastUpdate;
      },
    },
  ];
}
