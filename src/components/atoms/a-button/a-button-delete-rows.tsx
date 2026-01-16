import { X } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "./a-button";

import type { AButtonDeleteRowsProps } from "./a-button.types";

import { ButtonGroup } from "@/components/ui/button-group";
import { cn } from "@/lib/utils";

export const AButtonDeleteRows = React.forwardRef<HTMLButtonElement, AButtonDeleteRowsProps>(
  ({ selectedRows = 0, onClearSelectedRows, disabled, onDelete, className, classNames }, ref) => {
    const { t } = useTranslation("common");
    return (
      <ButtonGroup className={classNames?.wrrapper}>
        <AButton
          ref={ref}
          variant="outline"
          className={cn(
            "flex-1 gap-2 text-red-500 border-red-500",
            "hover:text-white hover:bg-red-500",
            className,
          )}
          disabled={disabled}
          onClick={onDelete}
        >
          {selectedRows > 0 ? t("button.deleteCount", { count: selectedRows }) : t("button.delete")}
        </AButton>
        {selectedRows > 0 && onClearSelectedRows && (
          <AButton
            variant="outline"
            className={cn("gap-2 text-red-500 border-red-500", "hover:text-white hover:bg-red-500")}
            onClick={onClearSelectedRows}
            disabled={disabled}
          >
            <X className="h-4 w-4" />
          </AButton>
        )}
      </ButtonGroup>
    );
  },
);

AButtonDeleteRows.displayName = "AButtonDeleteRows";
