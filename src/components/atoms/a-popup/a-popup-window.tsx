import * as React from "react";

import type { APopupWindowHandle, APopupWindowProps } from "./a-popup.types";

import { AButton } from "@/components/atoms/a-button";
import { cn } from "@/lib/utils";

/**
 * Builds window.open() features string from options
 */
const buildWindowFeatures = (
  options: Required<NonNullable<APopupWindowProps["windowOptions"]>>,
): string => {
  const { width, height, left, top, menubar, toolbar, location, status, resizable, scrollbars } =
    options;

  return [
    `width=${width}`,
    `height=${height}`,
    `left=${left}`,
    `top=${top}`,
    `menubar=${menubar ? "yes" : "no"}`,
    `toolbar=${toolbar ? "yes" : "no"}`,
    `location=${location ? "yes" : "no"}`,
    `status=${status ? "yes" : "no"}`,
    `resizable=${resizable ? "yes" : "no"}`,
    `scrollbars=${scrollbars ? "yes" : "no"}`,
  ].join(",");
};
export const APopupWindow = React.forwardRef<APopupWindowHandle, APopupWindowProps>(
  (
    { url, windowName = "popup", windowOptions, children, onOpen, onClose, className, ...props },
    ref,
  ) => {
    const popupRef = React.useRef<Window | null>(null);
    const intervalRef = React.useRef<number | null>(null);

    const handleClick = React.useCallback(() => {
      // If popup is already open, just focus it and return
      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.focus();
        return;
      }

      const defaults: Required<NonNullable<APopupWindowProps["windowOptions"]>> = {
        width: 680,
        height: 715,
        left: 50,
        top: 50,
        menubar: false,
        toolbar: false,
        location: false,
        status: false,
        resizable: false,
        scrollbars: false,
      };

      const mergedOptions = { ...defaults, ...(windowOptions ?? {}) };

      const screenLeft = window.screenLeft ?? window.screenX ?? 0;
      const screenTop = window.screenTop ?? window.screenY ?? 0;
      const outerWidth = window.outerWidth ?? window.innerWidth ?? mergedOptions.width;
      const outerHeight = window.outerHeight ?? window.innerHeight ?? mergedOptions.height;

      const left =
        windowOptions?.left ?? Math.max(screenLeft + (outerWidth - mergedOptions.width) / 2, 0);
      const top =
        windowOptions?.top ?? Math.max(screenTop + (outerHeight - mergedOptions.height) / 2, 0);

      const features = buildWindowFeatures({
        ...mergedOptions,
        left,
        top,
      });

      const popupWindow = window.open(url, windowName, features);

      if (!popupWindow) return;

      popupRef.current = popupWindow;

      onOpen?.(popupWindow);

      intervalRef.current = window.setInterval(() => {
        if (popupWindow.closed) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          intervalRef.current = null;
          popupRef.current = null;
          onClose?.();
        }
      }, 500);
    }, [url, windowName, windowOptions, onOpen, onClose]);

    React.useImperativeHandle(
      ref,
      () => ({
        open: handleClick,
      }),
      [handleClick],
    );

    React.useEffect(() => {
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, []);

    return (
      <AButton
        onClick={handleClick}
        className={cn(
          "hover:underline cursor-pointer text-left",
          !children ? "hidden" : "",
          className,
        )}
        {...props}
      >
        {children}
      </AButton>
    );
  },
);

APopupWindow.displayName = "APopupWindow";
