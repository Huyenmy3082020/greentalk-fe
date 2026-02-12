import React from "react";

import { APopupWindow, type APopupWindowHandle } from "@/components/atoms/a-popup";
import { serializeUrl, ROUTES } from "@/lib/configs";
interface Props {
  pointId: string;
  type: string;
  onClose: () => void;
}

export const OPointDetailIndividualPopupPortal = ({ pointId, type, onClose }: Props) => {
  const windowRef = React.useRef<APopupWindowHandle | null>(null);
  React.useEffect(() => {
    if (windowRef?.current) {
      windowRef.current?.open();
    }
  }, [pointId]);

  return (
    <APopupWindow
      key={pointId}
      ref={windowRef}
      windowName={`${type}-${pointId}`}
      url={serializeUrl(ROUTES.DASHBOARD.CONTROL.SETTINGS_POPUP, {
        id: String(pointId),
        type,
      })}
      onClose={onClose}
      windowOptions={{
        height: 600,
        width: 510,
      }}
    />
  );
};
