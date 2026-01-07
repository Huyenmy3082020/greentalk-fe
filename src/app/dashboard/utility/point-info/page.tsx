import React from "react";
import { useTranslation } from "react-i18next";

import { Body1 } from "@/components/atoms/a-typography";
import { OPointInfoStatistics, OPointInfoTable } from "@/components/organisms/o-point-info";
import { formatDateTime } from "@/lib/format";

export default function PointInfoPage() {
  const { t } = useTranslation("point-info");
  const [lastUpdate] = React.useState(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 items-end">
        <Body1>
          {t("lastUpdate")}: {formatDateTime(lastUpdate)}
        </Body1>
        <OPointInfoStatistics
          totalPoints={0}
          demandPoints={0}
          deviceRegistered={0}
          softwarePoints={0}
        />
      </div>
      <OPointInfoTable />
    </div>
  );
}
