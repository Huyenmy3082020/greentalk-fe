import React from "react";

import { useAlarmPopupSearchQuery } from "@/services/hooks";
import { useAuthStore } from "@/stores";

export const OAlarmPopupListener = React.memo(() => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  useAlarmPopupSearchQuery({
    options: {
      enabled: isAuthenticated,
    },
  });
  return null;
});
