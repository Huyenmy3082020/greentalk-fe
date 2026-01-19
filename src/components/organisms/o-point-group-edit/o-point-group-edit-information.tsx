import { useTranslation } from "react-i18next";

import { OPointGroupTable } from "./o-point--group-edit-table";

import { AButton } from "@/components/atoms/a-button";
import { Body2 } from "@/components/atoms/a-typography";
import { usePointGroupPointsQuery } from "@/services/hooks";

export const OPointGroupInformation = () => {
  const { t } = useTranslation("point-group");

  const { data, isLoading } = usePointGroupPointsQuery();
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <Body2 className="font-semibold">{t("information.title", {})}</Body2>

          <Body2 className="text-sm text-muted-foreground">
            {t("information.description", {})}
          </Body2>
        </div>

        <AButton type="button" variant="outline" size="sm" className="text-primary border-primary">
          {t("actions.relationSetting", {})}
        </AButton>
      </div>

      <OPointGroupTable data={data} isLoading={isLoading} />
    </div>
  );
};
