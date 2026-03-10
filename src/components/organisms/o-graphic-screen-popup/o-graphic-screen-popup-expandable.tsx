"use client";

import type { ReactNode } from "react";

import { ASwitch } from "@/components/atoms/a-switch";

interface Props {
  title: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
}

export function AExpandableSetting({ title, checked, onCheckedChange, children }: Props) {
  return (
    <div className="flex flex-col gap-3 bg-[#F8FAFC] rounded-lg">
      <div className="flex items-center justify-between px-4 py-3">
        <span>{title}</span>
        <ASwitch checked={checked} onCheckedChange={onCheckedChange} />
      </div>

      {checked && <div className="px-2 pb-3">{children}</div>}
    </div>
  );
}
