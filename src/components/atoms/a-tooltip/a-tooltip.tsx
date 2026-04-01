import type { ATooltipProps } from "./a-tooltip.types";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * ATooltip – Reusable atom tooltip wrapping shadcn/ui Tooltip.
 *
 * Provides a simplified API for hover tooltips on any element.
 * Supports both simple text and rich ReactNode content.
 *
 * @param props - ATooltipProps
 * @returns Tooltip-wrapped element or plain children if disabled
 *
 * @example
 * // Simple text tooltip
 * <ATooltip content="Hello world">
 *   <span>Hover me</span>
 * </ATooltip>
 *
 * @example
 * // Rich content tooltip
 * <ATooltip content={<div><strong>Title</strong><p>Description</p></div>} side="right">
 *   <Button>Info</Button>
 * </ATooltip>
 */
export const ATooltip = ({
  content,
  children,
  side = "top",
  align = "center",
  sideOffset = 4,
  contentClassName,
  asChild = true,
  showArrow = true,
  disabled = false,
}: ATooltipProps) => {
  if (disabled) {
    return <>{children}</>;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild={asChild}>{children}</TooltipTrigger>
      {/* Chỉ render TooltipContent khi có content, không switch tree cha */}
      {content && (
        <TooltipContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={cn(!showArrow && "[&>svg]:hidden", contentClassName)}
        >
          {content}
        </TooltipContent>
      )}
    </Tooltip>
  );
};
