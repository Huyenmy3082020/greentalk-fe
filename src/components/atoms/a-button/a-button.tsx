import * as React from "react";

import { ALoading } from "../a-loading";

import type { AButtonProps } from "./a-button.types";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * AButton
 *
 * Wrapper around the base `Button` component that adds:
 * - Loading state with a spinner and optional loading text
 * - Optional left and right icons
 * - Automatic disabling while loading
 */
export const AButton = React.forwardRef<HTMLButtonElement, AButtonProps>(
  ({ loading, loadingText, iconLeft, iconRight, children, disabled, className, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
          "cursor-pointer transition-[width] duration-200",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-2",
          "disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      >
        {loading && <ALoading />}
        {!loading && iconLeft}
        {loading && loadingText ? loadingText : children}
        {!loading && iconRight}
      </Button>
    );
  },
);

AButton.displayName = "AButton";
