import React from "react";

import type { AlarmStatusType } from "@/types";

import { APopupWindow, type APopupWindowHandle } from "@/components/atoms/a-popup";
import { ROUTES } from "@/lib/configs";
import { serializeUrl } from "@/lib/search-params";

interface Props {
  eventId: string;
  status: AlarmStatusType;
}
export const OAlarmPopupPortal = ({ eventId, status }: Props) => {
  const windowRef = React.useRef<APopupWindowHandle | null>(null);

  React.useEffect(() => {
    if (windowRef?.current) {
      windowRef.current?.open();
    }
  }, [eventId]);

  return (
    <APopupWindow
      key={eventId}
      ref={windowRef}
      windowName={`${status}-${eventId}-${new Date().getTime()}`}
      url={serializeUrl(ROUTES.DASHBOARD.ALARM.POPUP, {
        eid: eventId,
        status,
      })}
      windowOptions={{
        height: 600,
        width: 510,
      }}
    />
  );
};
