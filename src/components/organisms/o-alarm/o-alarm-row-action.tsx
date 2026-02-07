import { Check, CornerUpLeft, MoreHorizontal } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import type { Alarm } from "@/types/alarm.type";

import { ADropdown } from "@/components/atoms/a-dropdown";

interface OAlarmRowActionProps {
  alarm: Alarm;
  onUpdate?: (alarm: Alarm) => void;
}
export const OAlarmRowAction: React.FC<OAlarmRowActionProps> = ({ alarm, onUpdate }) => {
  const popupType = alarm.alertConfirmed;
  const { t } = useTranslation("alarm");

  const options = [
    {
      key: "toggle-confirm",
      label: popupType === 0 ? t("confirm") : t("unconfirm"),
      icon:
        popupType === 0 ? (
          <Check className="mr-2 size-4 text-primary" />
        ) : (
          <CornerUpLeft className="mr-2 size-4" />
        ),
      onSelect: () => onUpdate?.(alarm),
    },
  ];

  return (
    <ADropdown
      modal={false}
      options={options}
      contentProps={{
        side: "bottom",
        align: "end",
        sideOffset: 0,
      }}
    >
      <button
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted"
        onClick={(e) => e.stopPropagation()}
      >
        <MoreHorizontal className="size-5 text-muted-foreground" />
      </button>
    </ADropdown>
  );
};
