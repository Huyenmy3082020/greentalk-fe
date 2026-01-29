import { useTranslation } from "react-i18next";

import { ABadge } from "@/components/atoms/a-badge";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography/a-typography";
import { Separator } from "@/components/ui/separator";
import { PoinInfoSignLabel, type PointInfoSoft } from "@/types/point-info.types";

interface Props {
  data: PointInfoSoft;
}
export const OPointEditCompleteSoft = ({ data }: Props) => {
  const { t } = useTranslation("point-info-edit");
  return (
    <>
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.dataType")}</Subtitle1>
        <Content1 className="text-secondary-foreground">{data?.dataTypeName}</Content1>
      </div>
      <Separator className="bg-gray-200" />
      {/* TODO: variables */}
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.calcSettings")}</Subtitle1>
        <div>
          <Subtitle1 className="text-secondary-foreground">{data?.functionName}</Subtitle1>
          <div className="grid grid-cols-6 gap-4 h-7 p-1">
            <Content1 className="text-black col-span-3">
              {t("fields.calculationSourcePoint")}
            </Content1>
            <Content1 className="text-black col-span-1">{t("fields.sign")}</Content1>
            <Content1 className="text-black col-span-2">{t("fields.coefficient")}</Content1>
          </div>
          {data?.calcPoints?.map((point) => {
            return (
              <div className="grid grid-cols-6 gap-4 h-7 p-1">
                <Content1 className="text-foreground col-span-3">{point?.pointName}</Content1>
                <Content1 className="text-foreground col-span-1">
                  {PoinInfoSignLabel[point?.sign] ?? ""}
                </Content1>
                <Content1 className="text-foreground col-span-2">{point?.coefficient}</Content1>
              </div>
            );
          })}
        </div>
      </div>
      <Separator className="bg-gray-200" />
      {/*  TODO: point type name*/}
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.calcOrder")}</Subtitle1>
        <Content1 className="text-secondary-foreground">{data?.calcOrder}</Content1>
      </div>
      <Separator className="bg-gray-200" />
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.calcInterval")}</Subtitle1>
        <Content1 className="text-secondary-foreground">
          {data?.calcInterval < 60
            ? t("timeUnitWithValue.secondWithValue", {
                value: data?.calcInterval,
                ns: "common",
              })
            : t("timeUnitWithValue.minuteWithValue", {
                value: data?.calcInterval / 60,
                ns: "common",
              })}
        </Content1>
      </div>
      <Separator className="bg-gray-200" />
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.type")}</Subtitle1>
        <ABadge
          id="pointTypeName"
          variant="outline"
          className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
        >
          {data?.pointTypeName}
        </ABadge>
      </div>
      <Separator className="bg-gray-200" />
      {data?.unitName && (
        <>
          <div className="flex items-start gap-2">
            <Subtitle1 className="w-[180px]">{t("fields.unit")}</Subtitle1>
            <ABadge
              id="unitName"
              variant="outline"
              className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
            >
              {data?.unitName}
            </ABadge>
          </div>
          <Separator className="bg-gray-200" />
        </>
      )}
      {data?.softIntegerNumber && data?.softDecimalNumber && (
        <>
          <div className="flex items-start gap-2">
            <Subtitle1 className="w-[180px]">{t("fields.displaySettings")}</Subtitle1>
            <Content1 className="text-secondary-foreground">
              {t("fields.pointSignificantDigits", {
                integer: data?.softIntegerNumber,
                decimal: data?.softDecimalNumber,
              })}
            </Content1>
          </div>
        </>
      )}
    </>
  );
};
