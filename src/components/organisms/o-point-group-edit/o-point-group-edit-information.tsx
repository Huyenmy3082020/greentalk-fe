import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupTable } from "./o-point-group-edit-table";

import { AButton } from "@/components/atoms/a-button";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { usePointGroupPointsQuery } from "@/services/hooks";

export const OPointGroupInformation = () => {
  const { t } = useTranslation("point-group");

  const navigate = useNavigate();

  const handeOnConnect = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_CONNECT);
  };
  const { data, isLoading } = usePointGroupPointsQuery();
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <H6 className="font-semibold">{t("information.title", {})}</H6>

          <Subtitle1 className="font-normal text-muted-foreground">
            {t("information.description")}
          </Subtitle1>
        </div>

        <AButton
          type="button"
          variant="outline"
          size="sm"
          className="text-primary border-primary"
          onClick={handeOnConnect}
        >
          {t("actions.relationSetting", {})}
        </AButton>
      </div>

      <OPointGroupTable data={data} isLoading={isLoading} />
    </div>
  );
};
