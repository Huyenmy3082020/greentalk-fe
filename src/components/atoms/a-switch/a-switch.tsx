import { cva } from "class-variance-authority";
import * as React from "react";

import type { ASwitchProps } from "./a-switch.types";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const switchVariants = cva(
  "peer inline-flex shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] focus-visible:border-ring focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80",
        success:
          "data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80",
        warning:
          "data-[state=checked]:bg-yellow-600 data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80",
        destructive:
          "data-[state=checked]:bg-destructive data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80",
      },
      size: {
        sm: "h-4 w-7",
        default: "h-[1.15rem] w-8",
        lg: "h-6 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

// const switchThumbVariants = cva(
//   "pointer-events-none block rounded-full ring-0 transition-transform bg-background dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground",
//   {
//     variants: {
//       size: {
//         sm: "size-3 data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
//         default:
//           "size-4 data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
//         lg: "size-5 data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
//       },
//     },
//     defaultVariants: {
//       size: "default",
//     },
//   },
// );

/**
 * ASwitch
 *
 * Enhanced switch component with variant and size support.
 * Built on top of Radix UI Switch primitive.
 */
export const ASwitch = React.forwardRef<HTMLButtonElement, ASwitchProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <Switch
        ref={ref}
        data-slot="switch"
        className={cn(switchVariants({ variant, size }), className)}
        {...props}
      ></Switch>
    );
  },
);

ASwitch.displayName = "ASwitch";
