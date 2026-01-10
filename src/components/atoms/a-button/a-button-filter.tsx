import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "./a-button";

import type { AButtonFilterProps } from "./a-button.types";

import { cn } from "@/lib/utils";

export const AButtonFilter = React.forwardRef<HTMLButtonElement, AButtonFilterProps>(
  ({ open, ...props }, ref) => {
    const { t } = useTranslation("common");
    return (
      <AButton
        ref={ref}
        variant={"outline"}
        className={cn("border-gray-600", {
          "bg-primary text-white border-primary hover:bg-primary/90 hover:text-white": open,
        })}
        {...props}
      >
        {t("button.filter")}
      </AButton>
    );
  },
);
AButtonFilter.displayName = "AButtonFilter";
