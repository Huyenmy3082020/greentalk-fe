import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupTable } from "./o-point-group-edit-table";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H6 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { usePointGroupSubGroupListQuery } from "@/services/hooks";

export const OPointGroupInformation = ({ pointGroupId }: { pointGroupId: string }) => {
  const { t } = useTranslation("point-group");

  const navigate = useNavigate();

  const handleOnConnect = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_CONNECT);
  };
  const { data, isLoading } = usePointGroupSubGroupListQuery(
    Number(pointGroupId || 0),
    !!pointGroupId,
  );
  return (
    <div className="space-y-2">
      <H6>{t("information.title")}</H6>

      <div className="flex items-center justify-between">
        <Content1 className="text-secondary-foreground">{t("information.description")}</Content1>

        <AButton
          type="button"
          variant="outline"
          size="sm"
          className="text-primary border-primary"
          onClick={handleOnConnect}
        >
          {t("actions.relationSetting")}
        </AButton>
      </div>

      <OPointGroupTable data={data} isLoading={isLoading} />
    </div>
  );
};
