import React from "react";

import { OAlarmPopupPortal } from "./o-alarm-popup-portal";

import { useAlarmPopupSearchQuery } from "@/services/hooks";
import { AlarmStatus } from "@/types";

export const OAlarmPopupListener = () => {
  const { data } = useAlarmPopupSearchQuery();
  return (
    <React.Fragment>
      {/* Search Event */}
      {data?.searchEveId?.map((eventId, index) => (
        <OAlarmPopupPortal
          key={`${eventId}-${index}`}
          eventId={eventId}
          status={AlarmStatus.EVENT}
        />
      ))}
      {/* Restore Event */}
      {data?.restoreEveId?.map((eventId, index) => (
        <OAlarmPopupPortal
          key={`${eventId}-${index}`}
          eventId={eventId}
          status={AlarmStatus.RESTORE}
        />
      ))}
    </React.Fragment>
  );
};
