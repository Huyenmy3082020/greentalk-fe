import { useTranslation } from "react-i18next";

import type { MCardFilterProps } from "./m-card-filter.type";

import { AButton } from "@/components/atoms/a-button/a-button";
import { ACollapsible } from "@/components/atoms/a-collapsible/a-collapsible";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export const MCardFilter = ({
  children,
  open,
  onOpenChange,
  onReset,
  onApply,
}: MCardFilterProps) => {
  const { t } = useTranslation("common");
  return (
    <ACollapsible open={open} onOpenChange={onOpenChange}>
      <Card className="rounded-2xl py-4 border-none">
        <CardContent className="px-4 grid grid-cols-4 gap-6">{children}</CardContent>
        <CardFooter className="px-4 gap-4 justify-end">
          <AButton variant="outline" className="border-gray-600 text-gray-600" onClick={onReset}>
            {t("button.reset")}
          </AButton>
          <AButton onClick={onApply}>{t("button.search")}</AButton>
        </CardFooter>
      </Card>
    </ACollapsible>
  );
};
