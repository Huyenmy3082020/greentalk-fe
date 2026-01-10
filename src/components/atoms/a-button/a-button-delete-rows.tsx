import { X } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "./a-button";

import type { AButtonDeleteRowsProps } from "./a-button.types";

import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const AButtonDeleteRows = React.forwardRef<HTMLButtonElement, AButtonDeleteRowsProps>(
  ({ selectedRows = 0, ...props }, ref) => {
    const { t } = useTranslation("common");
    return (
      <AButton
        ref={ref}
        variant="outline"
        className={cn("gap-2 text-red-500 border-red-500", "hover:text-red-500")}
        {...props}
      >
        {t("button.deleteCount", { count: selectedRows })}
        <Separator orientation="vertical" className="bg-red-500" />
        <X className="h-4 w-4" />
      </AButton>
    );
  },
);

AButtonDeleteRows.displayName = "AButtonDeleteRows";
