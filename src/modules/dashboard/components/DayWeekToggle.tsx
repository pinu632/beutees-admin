import { useState } from "react"
import { cn } from "@/lib/utils"

type ToggleOption = "day" | "week"

type DayWeekToggleProps = {
    value?: ToggleOption
    onChange?: (value: ToggleOption) => void
}

export function DayWeekToggle({ value, onChange }: DayWeekToggleProps) {
    const [internalValue, setInternalValue] = useState<ToggleOption>("day")

    const active = value ?? internalValue

    const setValue = (val: ToggleOption) => {
        setInternalValue(val)
        onChange?.(val)
    }

    return (
        <div className="bg-slate-100 p-1 rounded-lg flex items-center shrink-0">
            <button
                onClick={() => setValue("day")}
                className={cn(
                    "px-3 py-1 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    active === "day"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                )}
            >
                Day
            </button>

            <button
                onClick={() => setValue("week")}
                className={cn(
                    "px-3 py-1 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    active === "week"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                )}
            >
                Week
            </button>
        </div>
    )
}
