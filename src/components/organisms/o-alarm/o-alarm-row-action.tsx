import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, CornerUpLeft, MoreHorizontal } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import type { Alarm } from "@/types/alarm.type";

interface OAlarmRowActionProps {
  alarm: Alarm;
  onConfirm?: (alarm: Alarm) => void;
  onCancelConfirm?: (alarm: Alarm) => void;
}
export const OAlarmRowAction: React.FC<OAlarmRowActionProps> = ({
  alarm,
  onConfirm,
  onCancelConfirm,
}) => {
  const popupType = alarm.alertConfirmed;
  const { t } = useTranslation("alarm");

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button
          className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="size-5 text-muted-foreground" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        side="bottom"
        align="end"
        sideOffset={0}
        collisionPadding={0}
        className="z-50 rounded-md border bg-white p-1 shadow-md"
        style={{ transform: "translateX(250px)" }}
      >
        {popupType === 1 && (
          <DropdownMenu.Item
            className="flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-sm hover:bg-muted"
            onClick={() => onConfirm?.(alarm)}
          >
            <Check className="size-4 text-primary" />
            {t("confirm")}
          </DropdownMenu.Item>
        )}

        {popupType === 0 && (
          <DropdownMenu.Item
            className="flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-sm hover:bg-muted"
            onClick={() => onCancelConfirm?.(alarm)}
          >
            <CornerUpLeft className="size-4" />
            {t("cancelConfirm")}
          </DropdownMenu.Item>
        )}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};
