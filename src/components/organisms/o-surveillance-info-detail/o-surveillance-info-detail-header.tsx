import { Trash2Icon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { toDisplayValue } from "./o-surveillance-info-detail.helper";

import type { SurveillanceInfoDetail } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H6, Subtitle2 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";

interface OSurveillanceInfoDetailHeaderProps {
  detail?: SurveillanceInfoDetail;
  isDeleteDisabled: boolean;
  isDeleting?: boolean;
  onBack: () => void;
  onDelete: () => void;
}

export const OSurveillanceInfoDetailHeader = ({
  detail,
  isDeleteDisabled,
  isDeleting = false,
  onBack,
  onDelete,
}: OSurveillanceInfoDetailHeaderProps) => {
  const { t } = useTranslation("surveillance-info");
  const { t: tCommon } = useTranslation("common");

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <H6 className="text-slate-900">{t("detail.title")}</H6>

        <div className="flex w-full flex-col gap-2 sm:flex-row md:ml-auto md:w-auto">
          <AButton
            variant="destructive"
            onClick={onDelete}
            disabled={isDeleteDisabled}
            loading={isDeleting}
            iconLeft={<Trash2Icon className="size-4" />}
            className="w-full sm:w-auto"
          >
            {t("detail.actions.deleteSelected")}
          </AButton>

          <AButton variant="outline" onClick={onBack} className="w-full sm:w-auto">
            {tCommon("button.backToList")}
          </AButton>
        </div>
      </div>

      <Card className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-none md:grid-cols-2 md:gap-4 xl:grid-cols-4">
        <div className="space-y-1">
          <Subtitle2 className="text-slate-500">{t("detail.pointInfo.pointId")}</Subtitle2>
          <Content1 className="font-medium text-slate-900">
            {toDisplayValue(detail?.pointId)}
          </Content1>
        </div>

        <div className="space-y-1">
          <Subtitle2 className="text-slate-500">{t("detail.pointInfo.pointName")}</Subtitle2>
          <Content1 className="font-medium text-slate-900">
            {toDisplayValue(detail?.pointName)}
          </Content1>
        </div>

        <div className="space-y-1">
          <Subtitle2 className="text-slate-500">{t("detail.pointInfo.deviceName")}</Subtitle2>
          <Content1 className="font-medium text-slate-900">
            {toDisplayValue(detail?.deviceName)}
          </Content1>
        </div>

        <div className="space-y-1">
          <Subtitle2 className="text-slate-500">{t("detail.pointInfo.measureType")}</Subtitle2>
          <Content1 className="font-medium text-slate-900">
            {toDisplayValue(detail?.measureType)}
          </Content1>
        </div>
      </Card>
    </div>
  );
};
