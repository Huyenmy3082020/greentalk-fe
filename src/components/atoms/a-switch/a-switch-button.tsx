import { ASwitch, ASwitchIndicator, ASwitchWrapper } from "./a-switch";

import type { ASwitchButtonProps } from "./a-switch.types";

import { cn } from "@/lib/utils";

export const ASwitchButton = ({ className, buttons, classNames, ...props }: ASwitchButtonProps) => {
  return (
    <ASwitchWrapper permanent className={cn("w-60 inline-grid ", classNames?.wrapper)}>
      <ASwitch
        size="xl"
        className={cn("w-full rounded-md p-1 border-none bg-slate-100", className)}
        thumbClassName={cn(
          "rounded-[4px] data-[state=checked]:bg-primary data-[state=unchecked]:bg-primary",
          classNames?.thumbar,
        )}
        {...props}
      />
      {buttons.map((button, index) => (
        <ASwitchIndicator
          key={index}
          state={index === 0 ? "on" : "off"}
          className={cn("w-1/2 text-foreground text-sm ", {
            "peer-data-[state=unchecked]:text-white": index === 0,
            "peer-data-[state=checked]:text-white": index === 1,
          })}
        >
          {button.label}
        </ASwitchIndicator>
      ))}
    </ASwitchWrapper>
  );
};
