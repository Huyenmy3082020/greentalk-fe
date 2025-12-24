import React from "react";

import { ALogo } from "./a-logo";

import type { ALogoProps } from "./a-logo.types";

import LogoCompany from "@/assets/images/logo-seiko.png";

export const ALogoCompany = React.forwardRef<HTMLImageElement, ALogoProps>(({ ...props }, ref) => {
  return <ALogo ref={ref} src={LogoCompany} {...props} />;
});
