import { useTranslation } from "react-i18next";

import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface StatusInfoProps {
  operationLock?: string;
  departure?: string;
}

export const OPointDetailStatus = ({ operationLock, departure }: StatusInfoProps) => {
  const { t } = useTranslation("list");

  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.statusInfo.title")}</H6>
      <Card className="flex flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        <div className="flex items-center gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.statusInfo.operationLock")}
          </Subtitle1>
          <Content1 className="text-secondary-foreground">{operationLock || "―"}</Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.statusInfo.departure")}
          </Subtitle1>
          <Subtitle1 className="text-secondary-foreground">
            {departure || t("detail.statusInfo.noDeparture")}
          </Subtitle1>
        </div>
      </Card>
    </div>
  );
};
