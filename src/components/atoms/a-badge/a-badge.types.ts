import type { badgeVariants } from "./a-badge";
import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

export type ABadgeVariant = VariantProps<typeof badgeVariants>["variant"];
export type ABadgeSize = VariantProps<typeof badgeVariants>["size"];

/**
 * Props for `ABadge`.
 *
 * Extends the native span element with variant and size support.
 */
export type ABadgeProps = {
  /** Visual style variant of the badge. */
  variant?: ABadgeVariant;
  /** Size variant of the badge. */
  size?: ABadgeSize;
  /** Render as a child component using Slot. */
  asChild?: boolean;
} & HTMLAttributes<HTMLSpanElement>;
