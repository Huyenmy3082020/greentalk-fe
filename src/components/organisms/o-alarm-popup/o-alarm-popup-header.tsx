import { AlarmWarningIcon, AlarmCheckIcon } from "@/components/atoms/a-icon";
import { cn } from "@/lib/utils";
import { AlarmStatus, type Alarm, type AlarmInfo, type AlarmStatusType } from "@/types";

interface Props {
  data?: Alarm;
  alarm?: AlarmInfo;
  status?: AlarmStatusType;
}

export const OAlarmPopupHeader = ({ alarm, status }: Props) => {
  const IconComponent = status === AlarmStatus.RESTORE ? AlarmCheckIcon : AlarmWarningIcon;

  return (
    <div
      className={cn(
        "relative h-[154px] flex flex-col items-center justify-center pt-8 pb-6 overflow-hidden",
      )}
      style={{
        background: alarm?.backgroundTo,
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(
              163.5deg,
              rgba(255,255,255,0.18) 0%,
              rgba(255,255,255,0.18) 50%,
              rgba(255,255,255,0) 50%
            )
          `,
        }}
      />
      <div className={cn("flex items-center justify-center rounded-full")}>
        <IconComponent className={cn("size-[94px] z-50")} strokeWidth={2.5} />
      </div>
    </div>
  );
};
