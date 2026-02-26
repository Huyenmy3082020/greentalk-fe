import type { TooltipContent } from "@/components/ui/tooltip";
import type { ComponentProps, ReactNode } from "react";

/**
 * Props for `ATooltip`.
 *
 * Wraps shadcn/ui Tooltip with a simplified API for common hover-text use cases.
 * @param content - Tooltip content (string or ReactNode)
 * @param children - Trigger element
 * @param side - Preferred side of the tooltip relative to trigger
 * @param align - Alignment of the tooltip relative to trigger
 * @param sideOffset - Distance in px from the trigger
 * @param delayDuration - Delay in ms before showing tooltip
 * @param contentClassName - Additional class for TooltipContent
 * @param asChild - If true, the trigger renders as a Slot (merges into child)
 * @param showArrow - If true, shows the tooltip arrow (default: true)
 * @param disabled - If true, tooltip is disabled and won't show
 */
export interface ATooltipProps {
  /** Tooltip content – can be a simple string or any ReactNode for rich content */
  content: ReactNode;
  /** The trigger element that activates the tooltip on hover */
  children: ReactNode;
  /** Preferred side of the tooltip relative to the trigger */
  side?: ComponentProps<typeof TooltipContent>["side"];
  /** Alignment of the tooltip relative to the trigger */
  align?: ComponentProps<typeof TooltipContent>["align"];
  /** Distance (px) between tooltip and trigger */
  sideOffset?: number;
  /** Delay (ms) before showing tooltip */
  delayDuration?: number;
  /** Additional CSS class for the tooltip content container */
  contentClassName?: string;
  /** If true, merges trigger props into the child element via Slot */
  asChild?: boolean;
  /** Show or hide the arrow indicator (default: true) */
  showArrow?: boolean;
  /** Disable the tooltip entirely */
  disabled?: boolean;
}
