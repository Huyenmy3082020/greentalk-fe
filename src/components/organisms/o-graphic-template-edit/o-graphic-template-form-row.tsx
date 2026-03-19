import React from "react";

import { Subtitle1 } from "@/components/atoms/a-typography";

interface FormRowProps {
  label: string;
  children: React.ReactNode;
  showDivider?: boolean;
}

export const OGraphicTemplateFormRow = ({ label, children, showDivider = true }: FormRowProps) => {
  return (
    <>
      <div className="flex gap-4 items-center">
        <Subtitle1 className="font-medium min-w-[200px] text-foreground">{label}</Subtitle1>

        <div className="text-foreground w-full  min-w-0">{children}</div>
      </div>
      {showDivider && <div className="border-b" />}
    </>
  );
};
