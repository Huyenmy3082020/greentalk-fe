import { cva } from "class-variance-authority";
import React from "react";

import type { ALogoProps } from "./a-logo.types";

import LogoApp from "@/assets/images/logo.png";
import { cn } from "@/lib/utils";

export const logoVariants = cva("object-contain", {
  variants: {
    size: {
      sm: "h-5 md:h-8",
      md: "h-7 md:h-10",
      lg: "h-9 md:h-12",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const ALogo = React.forwardRef<HTMLImageElement, ALogoProps>(
  ({ src = LogoApp, size = "md", alt = "App logo", className, ...props }, ref) => {
    return (
      <img
        ref={ref}
        src={src}
        alt={alt}
        className={cn(logoVariants({ size }), className)}
        {...props}
      />
    );
  },
);
