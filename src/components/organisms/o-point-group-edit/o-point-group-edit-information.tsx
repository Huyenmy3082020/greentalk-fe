import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { OPointGroupTable } from "./o-point-group-edit-table";

import type { GroupMasterResponse, PointGroupTreeData, PointInfoResponse } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H6 } from "@/components/atoms/a-typography";
import { ROUTES, serializeUrl } from "@/lib/configs";
import { usePointGroupSubGroupListQuery, usePointGroupSubPointListQuery } from "@/services/hooks";

export const OPointGroupInformation = ({
  pointGroupId,
  canEdit,
  isPointMainDefault,
}: {
  pointGroupId: string;
  canEdit: boolean;
  isPointMainDefault: boolean;
}) => {
  const { t } = useTranslation("point-group");

  const navigate = useNavigate();

  const handleOnConnect = () => {
    navigate(
      serializeUrl(ROUTES.DASHBOARD.UTILITY.POINT_GROUP_CONNECT, {
        gid: String(pointGroupId),
      }),
    );
  };
  const { data: dataGroup, isLoading: isLoadingGroup } = usePointGroupSubGroupListQuery(
    Number(pointGroupId || 0),
    !!pointGroupId,
  );

  const { data: dataPoint, isLoading: isLoadingPoint } = usePointGroupSubPointListQuery(
    Number(pointGroupId || 0),
    !!pointGroupId,
  );
  const isLoading = isLoadingGroup || isLoadingPoint;

  const mapPointGroupTreeData = (
    groups: GroupMasterResponse[],
    points: PointInfoResponse[],
  ): PointGroupTreeData[] => {
    const groupItems: PointGroupTreeData[] = groups.map((g) => ({
      groupId: g.id,
      pointId: undefined,
      name: g.name,
    }));

    const pointItems: PointGroupTreeData[] = points.map((p) => ({
      groupId: undefined,
      pointId: p.pointId,
      name: p.pointName,
    }));

    return [...pointItems, ...groupItems];
  };

  const treeData = React.useMemo(
    () => mapPointGroupTreeData(dataGroup ?? [], dataPoint ?? []),
    [dataGroup, dataPoint],
  );
  return (
    <div className="space-y-2">
      <H6>{t("information.title")}</H6>

      <div className="flex items-center  justify-between">
        <Content1 className="text-secondary-foreground">{t("information.description")}</Content1>

        {canEdit && !isPointMainDefault && (
          <AButton
            type="button"
            variant="outline"
            size="sm"
            className="text-primary border-primary"
            onClick={handleOnConnect}
          >
            {t("actions.relationSetting")}
          </AButton>
        )}
      </div>

      <OPointGroupTable data={treeData} isLoading={isLoading} />
    </div>
  );
};
