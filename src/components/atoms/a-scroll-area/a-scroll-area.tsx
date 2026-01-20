"use client";

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import * as React from "react";

import type { AScrollAreaProps } from "./a-scroll-area.types";

import { cn } from "@/lib/utils";

/**
 * AScrollArea
 *
 * Enhanced scroll area component with auto-scroll capability.
 * Built on top of Radix UI ScrollArea primitive and shadcn/ui.
 *
 * @example
 * <AScrollArea scrollToId="item-5" className="h-[300px]">
 *   {items.map(item => <div key={item.id} id={item.id}>{item.label}</div>)}
 * </AScrollArea>
 */
export const AScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  AScrollAreaProps
>(
  (
    { className, children, scrollToId, scrollDelay = 300, scrollBehavior = "smooth", ...props },
    ref,
  ) => {
    const viewportRef = React.useRef<HTMLDivElement>(null);

    // Auto-scroll to target element on mount
    React.useEffect(() => {
      if (!scrollToId || !viewportRef.current) return;

      const timer = setTimeout(() => {
        const targetElement = document.getElementById(scrollToId);
        const viewport = viewportRef.current;

        if (targetElement && viewport) {
          // Get positions relative to viewport
          const viewportRect = viewport.getBoundingClientRect();
          const targetRect = targetElement.getBoundingClientRect();

          // Calculate scroll position to center the target
          const scrollTop =
            viewport.scrollTop +
            (targetRect.top - viewportRect.top) -
            viewportRect.height / 2 +
            targetRect.height / 2;

          // Scroll within the viewport only
          viewport.scrollTo({
            top: scrollTop,
            behavior: scrollBehavior,
          });
        }
      }, scrollDelay);

      return () => clearTimeout(timer);
    }, [scrollToId, scrollDelay, scrollBehavior]);

    return (
      <ScrollAreaPrimitive.Root
        ref={ref}
        data-slot="scroll-area"
        className={cn("relative", className)}
        {...props}
      >
        <ScrollAreaPrimitive.Viewport
          ref={viewportRef}
          data-slot="scroll-area-viewport"
          className="focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1"
        >
          {children}
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar />
        <ScrollAreaPrimitive.Corner />
      </ScrollAreaPrimitive.Root>
    );
  },
);

AScrollArea.displayName = "AScrollArea";

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="bg-border relative flex-1 rounded-full"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  );
}
