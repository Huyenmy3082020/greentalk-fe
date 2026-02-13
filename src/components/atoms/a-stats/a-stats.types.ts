import type { LucideIcon } from "lucide-react";

export type AStatTrendType = "up" | "down" | "neutral";
export type AStatColor = "default" | "success" | "info" | "warning" | "error" | null;
export type AStatItem = {
  label: string;
  value?: string;
  trendType?: AStatTrendType;
  trendText?: string;
  icon?: LucideIcon;
  color?: AStatColor;
};

export type AStatsProps = {
  items: AStatItem[];
};
