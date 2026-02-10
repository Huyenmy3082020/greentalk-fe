import type { GraphicGetPointStatusResponse } from "@/types";

interface Props {
  data: GraphicGetPointStatusResponse;
}

export function PointStatusLayer({ data }: Props) {
  if (!data) return null;

  const rawPath = data.lock === 1 ? data.lockImagePath : data.imagePath;

  const imageUrl =
    rawPath && !rawPath.startsWith("http")
      ? `http://3.0.152.119:8080/GreenTALK/${rawPath}`
      : rawPath;

  return (
    <div
      className="absolute flex flex-col items-center"
      style={{
        left: 100,
        top: 100,
      }}
    >
      {imageUrl && <img src={imageUrl} alt={data.pointName} className="w-12 h-12" />}

      <div className="text-xs mt-1 text-center">
        <div className="font-semibold">{data.pointName}</div>

        {data.values?.map((v, i) => (
          <div key={i}>{v}</div>
        ))}
      </div>
    </div>
  );
}
