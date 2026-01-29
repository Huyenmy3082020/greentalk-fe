import { useTranslation } from "react-i18next";

import type { PointInfoDevice } from "@/types/point-info.types";

import { ABadge } from "@/components/atoms/a-badge/a-badge";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography/a-typography";
import { Separator } from "@/components/ui/separator";

interface Props {
  data: PointInfoDevice;
}
export const OPointEditCompleteDevice = ({ data }: Props) => {
  const { t } = useTranslation("point-info-edit");
  return (
    <>
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.deviceName")}</Subtitle1>{" "}
        <Content1 className="text-secondary-foreground">{data?.deviceName}</Content1>
        <Content1 className="text-secondary-foreground">{data?.deviceName}</Content1>
      </div>
      <Separator className="bg-gray-200" />
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.deviceMaker")}</Subtitle1>
        <Content1 className="text-secondary-foreground">{data?.deviceMakerName}</Content1>
      </div>
      <Separator className="bg-gray-200" />
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.deviceEquipment")}</Subtitle1>
        <Content1 className="text-secondary-foreground">{`${data?.deviceProductName}(${data?.deviceModelNumber})`}</Content1>
      </div>
      <Separator className="bg-gray-200" />
      <div className="flex items-start gap-2">
        <Subtitle1 className="w-[180px]">{t("fields.deviceData")}</Subtitle1>
        <Content1 className="text-secondary-foreground">{data?.deviceDataName}</Content1>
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
      {data?.deviceIntegerNumber && data?.deviceDecimalNumber && (
        <>
          <div className="flex items-start gap-2">
            <Subtitle1 className="w-[180px]">{t("fields.displaySettings")}</Subtitle1>
            <Content1 className="text-secondary-foreground">
              {t("fields.pointSignificantDigits", {
                integer: data?.deviceIntegerNumber,
                decimal: data?.deviceDecimalNumber,
              })}
            </Content1>
          </div>
        </>
      )}
    </>
  );
};
