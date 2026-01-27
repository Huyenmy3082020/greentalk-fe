import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import type { MButtonCreateProps } from "./m-button-create.types";

import { AButton } from "@/components/atoms/a-button";

export const MButtonCreate = React.forwardRef<HTMLButtonElement, MButtonCreateProps>(
  ({ children, ...props }, ref) => {
    const { t } = useTranslation("common");

    return (
      <AButton ref={ref} iconLeft={<PlusIcon />} {...props}>
        {children ?? t("button.newRegistration")}
      </AButton>
    );
  },
);

MButtonCreate.displayName = "MButtonCreate";
