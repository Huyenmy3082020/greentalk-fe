import { useTranslation } from "react-i18next";

import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";
import { formatDateTime } from "@/lib/helpers";
import { AlarmStatus, type Alarm, type AlarmStatusType } from "@/types";

interface AlertPopupContentProps {
  data?: Alarm;
  status?: AlarmStatusType;
}

export function OAlarmPopupContent({ data, status }: AlertPopupContentProps) {
  const { t } = useTranslation("alarm-popup");
  const showRestoredDate = status === AlarmStatus.RESTORE;

  return (
    <Card className="py-4 border-none">
      <CardContent className="px-4 space-y-4">
        <InfoRow
          label={t("occurrenceTime")}
          value={formatDateTime(data?.alertOutbreakTime, "DISPLAY_WITH_TIME")}
        />
        <Separator />
        <InfoRow label={t("originationPoint")} value={data?.pointName} />
        <Separator />
        <InfoRow label={t("detail")} value={data?.eventTitle} />
        {showRestoredDate && (
          <>
            <Separator />
            <InfoRow
              label={t("recoveryTime")}
              value={formatDateTime(data?.alertRestorationTime, "DISPLAY_WITH_TIME")}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

interface InfoRowProps {
  label?: string;
  value?: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex gap-6">
      <Subtitle1 className="text-foreground min-w-[140px]">{label ?? EMPTY_DATA}</Subtitle1>
      <Subtitle1 className="text-secondary-foreground">{value ?? EMPTY_DATA}</Subtitle1>
    </div>
  );
}
