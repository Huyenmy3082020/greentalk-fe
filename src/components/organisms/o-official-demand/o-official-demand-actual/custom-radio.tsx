import { cn } from "@/lib/utils";

interface CustomRadioProps {
  checked: boolean;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

export function CustomRadio({ checked, onClick, className, disabled }: CustomRadioProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group",
        "relative w-[18px] h-[18px] rounded-full border-[1.5px] bg-white shrink-0 transition-colors cursor-pointer",
        checked ? "border-primary" : "border-[#d1d5db]",
        "disabled:border-gray-100",
        className,
      )}
      disabled={disabled}
    >
      {checked && (
        <div
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-primary",
            "group-disabled:bg-gray-100",
          )}
        />
      )}
    </button>
  );
}
