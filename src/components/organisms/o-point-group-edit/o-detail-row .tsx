import React from "react";

import { Subtitle1 } from "@/components/atoms/a-typography";

type DetailRowProps = {
  label: React.ReactNode;
  value?: React.ReactNode;
  showDivider?: boolean;
};

export const DetailRow = ({ label, value, showDivider = true }: DetailRowProps) => {
  return (
    <>
      <div className="grid grid-cols-[156px_1fr] items-center">
        <Subtitle1 className="font-semibold">{label}</Subtitle1>
        <Subtitle1>{value}</Subtitle1>
      </div>

      {showDivider && <div className="border-t" />}
    </>
  );
};
