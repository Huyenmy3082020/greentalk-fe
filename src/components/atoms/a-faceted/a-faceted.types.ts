import type { Popover } from "@/components/ui/popover";

export type AFacetedValue<Multiple extends boolean> = Multiple extends true ? string[] : string;

export interface AFacetedContextValue<Multiple extends boolean = boolean> {
  value?: AFacetedValue<Multiple>;
  onItemSelect?: (value: string) => void;
  multiple?: Multiple;
}

export interface AFacetedProps<Multiple extends boolean = false> extends React.ComponentProps<
  typeof Popover
> {
  value?: AFacetedValue<Multiple>;
  onValueChange?: (value: AFacetedValue<Multiple> | undefined) => void;
  children?: React.ReactNode;
  multiple?: Multiple;
}
