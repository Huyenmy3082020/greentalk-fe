import type { LucideIcon } from "lucide-react";

export type AStatTrendType = "up" | "down" | "neutral";
export type AStatColor = "default" | "success" | "info" | "warning" | "error" | null;

export type AStatProps = {
  label: string;
  value?: string;
  trendType?: AStatTrendType;
  trendText?: string;
  icon?: LucideIcon;
  color?: AStatColor;
  className?: string;
  lineColor?: string;
  classNames?: {
    label?: string;
    value?: string;
  };
};
