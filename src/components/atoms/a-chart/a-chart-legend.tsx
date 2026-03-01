export type AChartLegendItem = {
  name: string;
  color: string;
  visible: boolean;
  seriesIndex: number;
};

interface AChartLegendProps {
  items: AChartLegendItem[];
  onToggle: (seriesIndex: number) => void;
}

export const AChartLegend = ({ items, onToggle }: AChartLegendProps) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-thin scrollbar-thumb-gray-300">
      {items.map((item) => (
        <button
          key={item.seriesIndex}
          onClick={() => onToggle(item.seriesIndex)}
          className={[
            "flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-xs transition-opacity",
            "hover:bg-gray-100 cursor-pointer select-none",
            item.visible ? "opacity-100" : "opacity-40 line-through",
          ].join(" ")}
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: item.color }}
          />
          <span>{item.name}</span>
        </button>
      ))}
    </div>
  );
};
