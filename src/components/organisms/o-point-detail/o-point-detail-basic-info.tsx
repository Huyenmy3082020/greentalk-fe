import { useTranslation } from "react-i18next";

import type { PointBasicInfo } from "@/types";

import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";
type Props = {
  basicInfo?: PointBasicInfo;
};

export const OPointDetailBasicInfo = ({ basicInfo }: Props) => {
  const { t } = useTranslation("list");
  const group1 = basicInfo?.group1;
  const group2 = basicInfo?.group2;

  // convert to boolean
  const hasGroup1 = !!group1;
  const hasGroup2 = !!group2;

  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.basicInfo.title")}</H6>
      <Card className="flex flex-1 flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        <div className="flex items-center gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">{t("detail.basicInfo.id")}</Subtitle1>
          <Content1 className="text-secondary-foreground font-medium">
            {basicInfo?.pointId ?? EMPTY_DATA}{" "}
          </Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">{t("detail.basicInfo.name")}</Subtitle1>
          <Content1 className="text-secondary-foreground font-medium">
            {basicInfo?.pointName ?? EMPTY_DATA}{" "}
          </Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex w-full items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">{t("detail.basicInfo.device")}</Subtitle1>
          <Content1 className="text-secondary-foreground font-medium">
            {basicInfo?.device ?? EMPTY_DATA}{" "}
          </Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.basicInfo.measurementType")}
          </Subtitle1>
          <Content1 className="text-secondary-foreground font-medium">
            {basicInfo?.measureKind ?? EMPTY_DATA}{" "}
          </Content1>
        </div>
        <Separator className="bg-gray-200" />
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">{t("detail.basicInfo.group")}</Subtitle1>

          <Subtitle1 className="flex items-center text-secondary-foreground font-medium">
            {hasGroup1 && hasGroup2 ? (
              <>
                <span className="pr-3">{group2}</span>
                <div className="mx-2 h-7 border-l border-gray-300" />
                <span className="pl-3">{group1}</span>
              </>
            ) : hasGroup1 ? (
              <span>{group1}</span>
            ) : hasGroup2 ? (
              <span>{group2}</span>
            ) : (
              <span>{EMPTY_DATA}</span>
            )}
          </Subtitle1>
        </div>
        <Separator className="bg-gray-200" />
      </Card>
    </div>
  );
};
