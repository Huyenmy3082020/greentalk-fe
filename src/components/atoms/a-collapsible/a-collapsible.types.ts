import type * as React from "react";

export type ACollapsibleProps = {
  /**
   * The content to be rendered inside the collapsible trigger.
   * @default undefined
   */
  trigger?: React.ReactNode;
  /**
   * The content to be rendered inside the collapsible content.
   * @default undefined
   */
  children: React.ReactNode;
  /**
   * Whether the collapsible is open.
   * @default false
   */
  open?: boolean;
  /**
   * Callback fired when the open state changes.
   * @param open - The new open state.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The class name to be applied to the collapsible trigger.
   * @default undefined
   */
  className?: string;
  classNames?: {
    trigger: string;
  };
  duration?: number;
};
