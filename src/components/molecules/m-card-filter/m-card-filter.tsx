import { useTranslation } from "react-i18next";

import type { MCardFilterProps } from "./m-card-filter.type";

import { AButton } from "@/components/atoms/a-button/a-button";
import { ACollapsible } from "@/components/atoms/a-collapsible/a-collapsible";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const MCardFilter = ({
  children,
  open = false,
  onOpenChange,
  onReset,
  onApply,
  classNames,
}: MCardFilterProps) => {
  const { t } = useTranslation("common");

  return (
    <ACollapsible open={open} onOpenChange={onOpenChange}>
      <Card className="rounded-2xl py-4 border-none">
        <CardContent
          className={cn("px-4 grid grid-cols-4 max-sm:grid-cols-1 gap-6 ", classNames?.content)}
        >
          {children}
        </CardContent>

        <CardFooter className={cn("px-4 gap-4 justify-end", classNames?.footer)}>
          <AButton variant="outline" className="border-gray-600 text-gray-600" onClick={onReset}>
            {t("button.reset")}
          </AButton>

          <AButton className="hidden" onClick={onApply}>
            {t("button.search")}
          </AButton>
        </CardFooter>
      </Card>
    </ACollapsible>
  );
};
