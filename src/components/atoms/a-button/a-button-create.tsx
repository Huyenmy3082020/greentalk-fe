import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "./a-button";

import type { AButtonCreateProps } from "./a-button.types";

export const AButtonCreate = React.forwardRef<HTMLButtonElement, AButtonCreateProps>(
  ({ children, ...props }, ref) => {
    const { t } = useTranslation("common");

    return (
      <AButton ref={ref} iconLeft={<PlusIcon />} {...props}>
        {children ?? t("button.newRegistration")}
      </AButton>
    );
  },
);

AButtonCreate.displayName = "AButtonCreate";
