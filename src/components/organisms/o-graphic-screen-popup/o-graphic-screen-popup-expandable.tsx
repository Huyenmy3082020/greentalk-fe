"use client";

import type { ReactNode } from "react";

import { ASwitch } from "@/components/atoms/a-switch";
import { Subtitle1 } from "@/components/atoms/a-typography";

interface Props {
  title: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
}

export function AExpandableSetting({ title, checked, onCheckedChange, children }: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-slate-50">
      <div className="flex items-center justify-between px-4 py-3">
        <Subtitle1 className="text-sm">{title}</Subtitle1>
        <ASwitch checked={checked} onCheckedChange={onCheckedChange} />
      </div>

      <div
        className={`overflow-hidden px-2 transition-all duration-200 ${
          checked ? "max-h-[500px] pb-3 opacity-100" : "max-h-0 pb-0 opacity-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
