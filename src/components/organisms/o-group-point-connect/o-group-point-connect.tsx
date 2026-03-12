import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";

import { OGroupPointConnectTableRegister } from "./o-group-point-connect-table-register";
import { OGroupPointConnectTableSelect } from "./o-group-point-connect-table-select";

import type { GroupPointResponse, PointRegisterListParams } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { getSearchParamValue, ROUTES } from "@/lib/configs";
import {
  usePointGroupDetailQuery,
  usePointGroupMutations,
  usePointRegisterListQuery,
} from "@/services/hooks";

export const OGroupPointConnect = () => {
  const { t } = useTranslation("point-group");
  const location = useLocation();
  const pointGroupId = getSearchParamValue(location.search, "gid") || "";

  const [selectData, setSelectData] = React.useState<GroupPointResponse[]>([]);
  const [registerData, setRegisterData] = React.useState<GroupPointResponse[]>([]);
  const [filterPointRegister, setFilterPointRegister] = React.useState<PointRegisterListParams>({
    groupId: Number(pointGroupId),
    registered: false,
  });

  const { data: DetailPointGroup } = usePointGroupDetailQuery(Number(pointGroupId), !!pointGroupId);
  const { data: dataPoint, isLoading: isLoadingDataPoint } = usePointRegisterListQuery(
    {
      groupId: Number(pointGroupId),
      registered: true,
    },
    !!pointGroupId,
  );

  const { data: PointRegisterList, isLoading: isLoadingPointRegisterList } =
    usePointRegisterListQuery(filterPointRegister, !!pointGroupId);
  const { isRegistering, registerPoints } = usePointGroupMutations();

  const handleAddPoint = (point: GroupPointResponse) => {
    setSelectData((prev) => prev.filter((p) => p.pointId !== point.pointId));

    setRegisterData((prev) => {
      if (prev.some((p) => p.pointId === point.pointId)) return prev;
      return [...prev, point];
    });
  };

  const handleRemovePoint = (point: GroupPointResponse) => {
    setRegisterData((prev) => prev.filter((p) => p.pointId !== point.pointId));
    const isCheckExist = PointRegisterList?.some((p) => p.pointId === point.pointId);
    if (isCheckExist) {
      setSelectData((prev) => {
        if (prev.some((p) => p.pointId === point.pointId)) return prev;
        return [...prev, point];
      });
    }
  };

  React.useEffect(() => {
    if (dataPoint.length) setRegisterData(dataPoint);
  }, [dataPoint]);

  React.useEffect(() => {
    if (PointRegisterList.length) {
      if (registerData.length) {
        const pointIds = registerData.map((p) => p.pointId);
        const newPointRegisterList = PointRegisterList.filter((p) => !pointIds.includes(p.pointId));
        setSelectData(newPointRegisterList);
      } else {
        setSelectData(PointRegisterList);
      }
    }
  }, [PointRegisterList, registerData]);

  const navigate = useNavigate();

  const routeDirection = pointGroupId
    ? `${ROUTES.DASHBOARD.UTILITY.POINT_GROUP_EDIT}?gid=${pointGroupId}`
    : ROUTES.DASHBOARD.UTILITY.POINT_GROUP_LIST;

  const handleCancel = () => {
    navigate(routeDirection, {
      replace: true,
    });
  };

  const handleRegister = async () => {
    if (!pointGroupId) return;
    const res = await registerPoints({
      groupId: Number(pointGroupId),
      pointIds: registerData.map((item) => item.pointId),
    });
    if (res) {
      navigate(routeDirection, {
        replace: true,
      });
    }
  };
  return (
    <div>
      <H6 className="mb-2">{t("groupConnect.title")}</H6>
      <div className="space-y-4">
        {/* Base info */}
        <Card className="border border-border  p-4">
          <CardContent className="space-y-4 p-0">
            {/* Row 1 */}
            <div className="grid grid-cols-[120px_1fr] items-center">
              <Subtitle1 className="font-semibold">{t("groupId")}</Subtitle1>
              <Subtitle1 className="text-muted-foreground font-semibold">
                {DetailPointGroup?.groupId}
              </Subtitle1>
            </div>

            {/* Divider */}
            <div className="border-t" />

            {/* Row 2 */}
            <div className="grid grid-cols-[120px_1fr] items-center ">
              <Subtitle1 className="font-semibold">{t("groupConnect.groupName")}</Subtitle1>
              <Subtitle1 className=" text-muted-foreground font-semibold">
                {DetailPointGroup?.groupName}
              </Subtitle1>
            </div>
          </CardContent>
        </Card>

        <div>
          <H6 className="mb-2">{t("groupConnect.pointRegistrationTitle")}</H6>
          {/* Tables */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card className="p-4">
              <CardContent className="p-0">
                <OGroupPointConnectTableRegister
                  data={registerData}
                  isLoading={isLoadingDataPoint}
                  onRemove={handleRemovePoint}
                />
              </CardContent>
            </Card>

            <Card className="p-4">
              <CardContent className="p-0">
                <OGroupPointConnectTableSelect
                  setFilter={setFilterPointRegister}
                  data={selectData}
                  isLoading={isLoadingPointRegisterList}
                  onAdd={handleAddPoint}
                />
              </CardContent>
            </Card>
          </div>
          {/* action */}
          <div className="flex justify-end gap-4">
            <AButton className="w-[154px] " onClick={handleCancel} variant="outline">
              {t("common:button.cancel")}
            </AButton>
            <AButton loading={isRegistering} className="w-[154px] " onClick={handleRegister}>
              {t("common:button.register")}
            </AButton>
          </div>
        </div>
      </div>
    </div>
  );
};
