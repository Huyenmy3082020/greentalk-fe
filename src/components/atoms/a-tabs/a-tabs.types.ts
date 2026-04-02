/**
 * Single tab configuration used by `ATabs`.
 */
export type ATabItem = {
  /** Value used to control and identify the tab. */
  value: string;
  /** Text or node rendered in the tab trigger. Accepts ReactNode for custom indicators. */
  label: string | React.ReactNode;
  /** Content rendered when this tab is active. */
  content: React.ReactNode;
  /** Whether the tab is disabled and cannot be activated. */
  disabled?: boolean;
  /** Whether the tab should be visually hidden. */
  hidden?: boolean;
  isError?: boolean;
};

/**
 * Props for `ATabs`.
 */
export type ATabsProps = {
  /** List of tab items to render. */
  tabs: Array<ATabItem>;
  /** Default active tab value when uncontrolled. */
  defaultValue?: string;
  /** Controlled active tab value. */
  value?: string;
  /** Called when the active tab changes. */
  onChange?: (value: string) => void;
  /** Additional classes applied to the outer tabs container. */
  className?: string;
  /** Optional action slot (e.g., button) rendered next to tabs. */
  actionSlot?: React.ReactNode;
  classNames?: {
    tabsList?: string;
    wrapper?: string;
  };
} & React.RefAttributes<HTMLDivElement>;
