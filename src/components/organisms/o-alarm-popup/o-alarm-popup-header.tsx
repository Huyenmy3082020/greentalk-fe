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
    >
      <div
        className="absolute inset-0"
        style={{
          background: alarm?.backgroundFrom,
          clipPath: "polygon(0 0, calc(100% - 0px) 0, 0 100%, 0 100%)",
        }}
      />

      {/* Right side - Deeper red (#FF6B5B) */}
      <div
        className="absolute inset-0"
        style={{
          background: alarm?.backgroundTo,
          clipPath: "polygon(calc(100% - 0px) 0, 100% 0, 100% 100%, 0 100%)",
        }}
      />
      <div className={cn("flex items-center justify-center rounded-full")}>
        <IconComponent className={cn("size-[94px] z-50")} strokeWidth={2.5} />
      </div>
    </div>
  );
};
