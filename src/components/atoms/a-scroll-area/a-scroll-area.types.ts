import type * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import type * as React from "react";

export interface AScrollAreaProps extends React.ComponentProps<typeof ScrollAreaPrimitive.Root> {
  /**
   * ID of the element to auto-scroll to on mount
   * If provided, the ScrollArea will automatically scroll to center this element
   */
  scrollToId?: string;
  /**
   * Delay in milliseconds before triggering auto-scroll
   * @default 300
   */
  scrollDelay?: number;
  /**
   * Scroll behavior
   * @default "smooth"
   */
  scrollBehavior?: ScrollBehavior;
}
