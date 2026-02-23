import React from "react";

import { OAlarmPopupPortal } from "./o-alarm-popup-portal";

import { useAlarmPopupSearchQuery } from "@/services/hooks";
import { useAuthStore } from "@/stores";
import { AlarmStatus } from "@/types";

export const OAlarmPopupListener = React.memo(() => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data } = useAlarmPopupSearchQuery({
    options: {
      enabled: isAuthenticated,
    },
  });
  return (
    <React.Fragment>
      {/* Search Event */}
      {data?.searchEveId?.map((eventId, index) => (
        <OAlarmPopupPortal
          key={`${AlarmStatus.EVENT}-${eventId}-${index}`}
          eventId={eventId}
          status={AlarmStatus.EVENT}
        />
      ))}
      {/* Restore Event */}
      {data?.restoreEveId?.map((eventId, index) => (
        <OAlarmPopupPortal
          key={`${AlarmStatus.RESTORE}-${eventId}-${index}`}
          eventId={eventId}
          status={AlarmStatus.RESTORE}
        />
      ))}
    </React.Fragment>
  );
});
