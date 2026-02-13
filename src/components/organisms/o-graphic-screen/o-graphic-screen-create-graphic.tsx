"use client";

import type { GraphicCreateReponse } from "@/types";

interface Props {
  data: GraphicCreateReponse;
}

export function CreateGraphic({ data }: Props) {
  return (
    <div className="p-4 bg-white rounded shadow">
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
