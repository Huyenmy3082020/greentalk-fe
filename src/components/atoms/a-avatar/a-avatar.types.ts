import type { aAvatarVariant } from "./a-avatar";
import type { VariantProps } from "class-variance-authority";

export type AAvatarSize = VariantProps<typeof aAvatarVariant>["size"];
export type AAvatarProps = {
  src?: string;
  alt?: string;
  fallBack?: string;
  className?: string;
  size?: AAvatarSize;
  indicator?: React.ReactNode;
  classNames?: {
    indicator?: string;
    image?: string;
    fallBack?: string;
  };
};
