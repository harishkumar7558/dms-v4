import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { convertDayMonthYear } from "@/utils/dateUtils";
import { useRef } from "react";

export default function SingleDatePicker({
  label = "Date",
  value = "", // yyyy-MM-dd
  onChange, // expects yyyy-MM-dd
  minDate,
  className = "",
  name,
  disabled = false,
}) {
  const dateRef = useRef(null);

  return (
    <div className="flex flex-col gap-1 min-w-0 relative">
      <Label className="text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </Label>

      {/* Visible formatted input */}
      <Input
        type="text"
        value={convertDayMonthYear(value)}
        readOnly
        onClick={() => dateRef.current?.showPicker()}
        className={`h-9 text-sm bg-slate-50 dark:bg-gray-700 cursor-pointer ${className}`}
      />

      {/* Hidden native date picker */}
      <Input
        ref={dateRef}
        type="date"
        name={name}
        value={value}
        min={minDate}
        disabled={disabled}
        onChange={onChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
    </div>
  );
}
