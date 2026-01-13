import { useTranslation } from "react-i18next";

import { ABadge } from "@/components/atoms/a-badge";
import { Body1 } from "@/components/atoms/a-typography";

interface OPointInfoStatisticsProps {
  pointLength: number;
  demandPointLength: number;
  devicePointLength: number;
  softPointLength: number;
}

export const OPointInfoStatistics = ({
  pointLength,
  demandPointLength,
  devicePointLength,
  softPointLength,
}: OPointInfoStatisticsProps) => {
  const { t } = useTranslation("point-info");

  const statistics = [
    { label: t("totalPoints"), value: pointLength, variant: "default" as const },
    { label: t("demandPoints"), value: demandPointLength, variant: "default" as const },
    { label: t("deviceRegistered"), value: devicePointLength, variant: "default" as const },
    { label: t("softwarePoints"), value: softPointLength, variant: "default" as const },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 justify-end">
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
