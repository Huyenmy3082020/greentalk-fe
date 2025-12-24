import { LoaderIcon } from "lucide-react";
import React from "react";

import type { ALoadingProps } from "./a-loading.types";

import { cn } from "@/lib/utils";

export const ALoading = React.forwardRef<SVGSVGElement, ALoadingProps>(
  ({ className, ...props }, ref) => {
    return (
      <LoaderIcon
        ref={ref}
        role="status"
        aria-label="Loading"
        className={cn("size-4 animate-spin", className)}
        {...props}
      />
    );
  },
);
