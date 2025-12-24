import { cva } from "class-variance-authority";
import React from "react";

import type { AAvatarProps } from "./a-avatar.types";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export const aAvatarVariant = cva("overflow-visible", {
  variants: {
    size: {
      xs: "size-4 md:size-6",
      sm: "size-6 md:size-8",
      md: "size-8 md:size-10",
      lg: "size-12 md:size-14",
      xl: "size-18 md:size-20",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const AAvatar = React.forwardRef<HTMLImageElement, AAvatarProps>(
  ({ alt, fallBack = "CN", src, className, size, indicator, classNames, ...props }, ref) => {
    return (
      <Avatar className={cn(aAvatarVariant({ size }), className)}>
        <AvatarImage ref={ref} {...props} src={src} alt={alt} className={classNames?.image} />
        <AvatarFallback className={classNames?.fallBack}>{fallBack}</AvatarFallback>
        {indicator && (
          <AvatarIndicator className={classNames?.indicator}>{indicator}</AvatarIndicator>
        )}
      </Avatar>
    );
  },
);

function AvatarIndicator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="avatar-indicator"
      className={cn("absolute flex size-6 items-center justify-center", className)}
      {...props}
    />
  );
}
