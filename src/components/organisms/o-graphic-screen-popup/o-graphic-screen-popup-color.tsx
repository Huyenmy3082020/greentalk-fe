export const TEXT_SIZE_OPTIONS = [8, 10, 12, 16, 18, 24, 32, 48, 72].map((size) => ({
  label: String(size),
  value: String(size),
}));

export const GRAPHIC_COLOR_ARRAY = [
  ["#FFFFFF", "#C0C0C0", "#808080", "#000000"],
  ["#FF0000", "#800000", "#FF00FF", "#800080"],
  ["#00FF00", "#008000", "#FFFF00", "#808000"],
  ["#0000FF", "#000080", "#00FFFF", "#008080"],
];

export const COLOR_OPTIONS = GRAPHIC_COLOR_ARRAY.flat().map((color) => ({
  value: color,
  label: color,
  icon: (
    <span
      className="inline-block h-5 w-5 rounded-sm border border-gray-300"
      style={{ backgroundColor: color }}
    />
  ),
}));
