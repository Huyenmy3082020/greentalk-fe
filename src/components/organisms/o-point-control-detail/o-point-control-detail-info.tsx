import { useTranslation } from "react-i18next";

import type { ControlDetailPoint } from "@/types";

import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";

interface OPointControlDetailInfoProps {
  pointInfo?: ControlDetailPoint;
}

/**
 * Description: Section 1 — Control Point Information card.
 * Displays point ID, name, device, and measurement type.
 * @param {OPointControlDetailInfoProps} props - Component props containing point info data.
 * @returns {JSX.Element} - The rendered control point information card.
 */
export const OPointControlDetailInfo = ({ pointInfo }: OPointControlDetailInfoProps) => {
  const { t } = useTranslation("control-detail");

  const rows = [
    { label: t("pointInfo.id"), value: pointInfo?.pointId },
    { label: t("pointInfo.name"), value: pointInfo?.pointName },
    { label: t("pointInfo.device"), value: pointInfo?.device },
    { label: t("pointInfo.measureType"), value: pointInfo?.measureType },
  ];

  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("pointInfo.title")}</H6>
      <Card className="flex flex-1 flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        {rows.map((row, index) => (
          <div key={row.label}>
            <div className="flex items-start gap-3">
              <Subtitle1 className="w-[150px] text-slate-900">{row.label}</Subtitle1>
              <Content1 className="text-secondary-foreground font-medium">
                {row.value ?? EMPTY_DATA}
              </Content1>
            </div>
            {index < rows.length - 1 && <Separator className="mt-3 bg-gray-200" />}
          </div>
        ))}
      </Card>
    </div>
  );
};
