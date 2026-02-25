import { useTranslation } from "react-i18next";

import { PointRenderCellDisplay } from "../o-point-list";
import { mapPointLockI18n, mapPointSecessionDetail } from "../o-point-list/o-point-list-helper";

import type { PointOperationLock, PointSecession } from "@/types";

import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";

interface StatusInfoProps {
  pointLock?: PointOperationLock | null;
  pointSecession?: PointSecession | null;
}

export const OPointDetailStatus = ({ pointLock, pointSecession }: StatusInfoProps) => {
  const { t } = useTranslation("list");
  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.statusInfo.title")}</H6>
      <Card className="flex flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        <div className="flex items-center gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.statusInfo.operationLock")}
          </Subtitle1>
          <Content1 className="font-medium text-transparent">
            <PointRenderCellDisplay
              text={mapPointLockI18n(Number(pointLock?.pointOperationLock), t) ?? EMPTY_DATA}
              color={pointLock?.color}
            />
          </Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.statusInfo.departure")}
          </Subtitle1>
          <Content1 className="font-medium">
            <PointRenderCellDisplay
              text={mapPointSecessionDetail(Number(pointSecession?.pointSecession), t)}
              color={pointSecession?.color}
            />
          </Content1>
        </div>
      </Card>
    </div>
  );
};
