import { cn } from "@/lib/utils";

interface CustomRadioProps {
  checked: boolean;
  onClick: () => void;
  className?: string;
}

export function CustomRadio({ checked, onClick, className }: CustomRadioProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative w-[18px] h-[18px] rounded-full border-[1.5px] bg-white shrink-0 transition-colors cursor-pointer",
        checked ? "border-[#178d23]" : "border-[#d1d5db]",
        className,
      )}
    >
      {checked && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[12px] h-[12px] rounded-full bg-[#178d23]" />
      )}
    </button>
  );
}
