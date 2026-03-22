import { BuildBackgroundImageStyle } from "./o-graphic-helper";
import { LinkableGraphicWrapper } from "./o-graphic-screen-chart-render-link";

import type { BackgroundGraphicItem, GraphicEditModeType } from "@/types";

import { getFullUrl } from "@/lib/helpers/get-url-helper";

const MAX_WIDTH = 1600;
const MAX_HEIGHT = 740;

interface BackgroundImageProps {
  data: BackgroundGraphicItem;
  mode?: GraphicEditModeType;
}

export function BackgroundImage({ data, mode }: BackgroundImageProps) {
  const imageUrl = `${getFullUrl(data.imagePath)}?t=${Date.now()}`;
  if (!imageUrl) return null;

  return (
    <LinkableGraphicWrapper obj={data ?? undefined} zIndex={0} type={mode}>
      <img
        src={imageUrl}
        alt=""
        style={{
          ...BuildBackgroundImageStyle(data, MAX_WIDTH, MAX_HEIGHT),
          marginLeft: "auto",
          marginRight: "auto",
        }}
      />
    </LinkableGraphicWrapper>
  );
}
