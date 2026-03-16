import { Caption, Subtitle2 } from "@/components/atoms/a-typography";

export const OSurveillanceTermLegend = () => {
  const legends = [
    {
      color: "var(--color-white)",
      title: "監視期間が未設定の日",
    },
    {
      color: "var(--color-green-100)",
      title: "通常期間稼働日監視となる日",
    },
    {
      color: "var(--color-yellow-100)",
      title: "通常期間非稼働日監視となる日",
    },
    {
      color: "var(--color-red-100)",
      title: "特殊期間監視となる日",
    },
  ];
  return (
    <div className="flex flex-col gap-4">
      <Subtitle2>凡例</Subtitle2>
      <div className="flex flex-col gap-2">
        {legends.map((legend, index) => (
          <div key={index} className="flex gap-2 items-center">
            <div
              className="size-6 border border-slate-200"
              style={{
                background: legend.color,
              }}
            />
            <Caption>{legend.title}</Caption>
          </div>
        ))}
      </div>
    </div>
  );
};
