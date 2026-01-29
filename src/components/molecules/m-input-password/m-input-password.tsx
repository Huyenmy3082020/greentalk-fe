import { EyeIcon, EyeOffIcon } from "lucide-react";
import React, { useState } from "react";

import type { MInputPasswordProps } from "./m-input-password.types";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { cn } from "@/lib/utils";

export const MInputPassword = React.forwardRef<HTMLInputElement, MInputPasswordProps>(
  ({ className, disabledEyes = false, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const inputType: React.HTMLInputTypeAttribute = showPassword ? "text" : "password";

    const Icon = showPassword ? EyeOffIcon : EyeIcon;

    const handleShowPassword = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <div className="relative">
        <AInput ref={ref} type={inputType} className={cn("pr-9", className)} {...props} />
        {disabledEyes ? null : (
          <AButton
            variant="ghost"
            type="button"
            size="icon"
            onClick={handleShowPassword}
            aria-pressed={showPassword}
            aria-label="Password"
            className="size-8 absolute right-2.5 top-1/2 translate-y-[calc(-50%+5px)] [&>svg:not([class*='size-'])]:size-5"
          >
            <Icon />
          </AButton>
        )}
      </div>
    );
  },
);
