import { Trash2Icon } from "lucide-react";
import React from "react";

import { AButton } from "./a-button";

import type { AButtonDeleteRowProps } from "./a-button.types";

import { cn } from "@/lib/utils";

export const AButtonDeleteRow = React.forwardRef<HTMLButtonElement, AButtonDeleteRowProps>(
  ({ onDelete, className, ...props }, ref) => {
    return (
      <div className="flex items-center justify-end">
        <AButton
          {...props}
          ref={ref}
          type="button"
          variant="ghost"
          className={cn("p-0! h-5", className)}
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
        >
          <Trash2Icon className="size-5! text-red-500" />
        </AButton>
      </div>
    );
  },
);
