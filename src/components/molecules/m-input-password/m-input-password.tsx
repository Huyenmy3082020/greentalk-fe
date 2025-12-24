import { EyeIcon, EyeOffIcon } from "lucide-react";
import React, { useState } from "react";

import type { MInputPasswordProps } from "./m-input-password.types";

import { AInputGroup, AInputGroupButton } from "@/components/atoms/a-input-group";

export const MInputPassword = React.forwardRef<HTMLInputElement, MInputPasswordProps>(
  ({ ...props }, ref) => {
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const inputType: React.HTMLInputTypeAttribute = showPassword ? "text" : "password";

    const Icon = showPassword ? EyeOffIcon : EyeIcon;

    const handleShowPassword = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <AInputGroup
        {...props}
        ref={ref}
        type={inputType}
        endAddon={
          <AInputGroupButton
            type="button"
            onClick={handleShowPassword}
            aria-pressed={showPassword}
            aria-label="Password"
          >
            <Icon strokeWidth={3} />
          </AInputGroupButton>
        }
      />
    );
  },
);
