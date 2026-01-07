import { useTranslation } from "react-i18next";

import { ABadge } from "@/components/atoms/a-badge";
import { Body1 } from "@/components/atoms/a-typography";

interface OPointInfoStatisticsProps {
  totalPoints: number;
  demandPoints: number;
  deviceRegistered: number;
  softwarePoints: number;
}

export const OPointInfoStatistics = ({
  totalPoints,
  demandPoints,
  deviceRegistered,
  softwarePoints,
}: OPointInfoStatisticsProps) => {
  const { t } = useTranslation("point-info");

  const statistics = [
    { label: t("totalPoints"), value: totalPoints, variant: "default" as const },
    { label: t("demandPoints"), value: demandPoints, variant: "default" as const },
    { label: t("deviceRegistered"), value: deviceRegistered, variant: "default" as const },
    { label: t("softwarePoints"), value: softwarePoints, variant: "default" as const },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {statistics.map((stat, index) => (
        <ABadge
          key={index}
          variant="outline"
          className="px-2 py-1 border-primary text-primary bg-transparent rounded-[4px]"
        >
          <Body1>
            {stat.label}: {stat.value}
          </Body1>
        </ABadge>
      ))}
    </div>
  );
};
