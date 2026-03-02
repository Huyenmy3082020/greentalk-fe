import { BuildBackgroundImageStyle } from "./o-graphic-helper";
import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { BackgroundGraphicItem } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

const MAX_WIDTH = 1600;
const MAX_HEIGHT = 740;

interface BackgroundImageProps {
  data: BackgroundGraphicItem;
}

export function BackgroundImage({ data }: BackgroundImageProps) {
  const imageUrl = getFullUrl(data.imagePath);
  if (!imageUrl) return null;

  return (
    <LinkableGraphicWrapper linkId={data.linkId ?? undefined} zIndex={data.stackingOrder}>
      <img src={imageUrl} alt="" style={BuildBackgroundImageStyle(data, MAX_WIDTH, MAX_HEIGHT)} />
    </LinkableGraphicWrapper>
  );
}
