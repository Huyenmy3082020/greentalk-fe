import React from "react";

import { Subtitle1 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";

interface FormRowProps {
  label: string;
  children: React.ReactNode;
  showDivider?: boolean;
  classNameLabel?: string;
}

export const OGraphicTemplateFormRow = ({
  label,
  children,
  showDivider = true,
  classNameLabel,
}: FormRowProps) => {
  return (
    <>
      <div className="flex gap-4 items-center">
        <Subtitle1 className={cn("font-medium min-w-[200px] text-foreground", classNameLabel)}>
          {label}
        </Subtitle1>

        <div className="text-foreground w-full  min-w-0">{children}</div>
      </div>
      {showDivider && <div className="border-b" />}
    </>
  );
};
