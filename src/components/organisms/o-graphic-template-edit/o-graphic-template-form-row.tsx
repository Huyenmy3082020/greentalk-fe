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
      <div className="grid grid-cols-[200px_1fr] gap-4 items-center">
        <Subtitle1 className="font-medium text-foreground">{label}</Subtitle1>

        <div className="text-foreground">{children}</div>
      </div>
      {showDivider && <div className="border-b" />}
    </>
  );
};
