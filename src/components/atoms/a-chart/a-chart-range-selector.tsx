export type ARangeSelectorButton = {
  key: string;
  label: string;
  rangeMs: number; // milliseconds
};

interface AChartRangeSelectorProps {
  buttons: ARangeSelectorButton[];
  activeKey: string | null;
  onSelect: (key: string) => void;
}

export const AChartRangeSelector = ({ buttons, activeKey, onSelect }: AChartRangeSelectorProps) => {
  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-gray-500 mr-1">Zoom</span>
      {buttons.map((btn) => (
        <button
          key={btn.key}
          onClick={() => onSelect(btn.key)}
          className={[
            "px-3 py-1 text-xs font-bold rounded border transition-colors",
            activeKey === btn.key
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-blue-800 border-gray-300 hover:bg-blue-50",
          ].join(" ")}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
};
