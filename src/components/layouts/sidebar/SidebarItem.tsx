import { cn } from "@/lib/utils"
import { type LucideIcon } from "lucide-react"
import { useNavigate } from "react-router-dom"

// Update SidebarItemProps to include onClick
type SidebarItemProps = {
    icon: LucideIcon
    label: string
    active?: boolean
    isCollapsed?: boolean
    to?: string
    onClick?: () => void
}

export function SidebarItem({
    icon: Icon,
    label,
    active,
    isCollapsed,
    to,
    onClick,
}: SidebarItemProps) {

    const navigate = useNavigate()
    return (
        <button
            onClick={() => {
                if (onClick) {
                    onClick()
                } else if (to) {
                    navigate(to)
                }
            }}
            className={cn(
                "flex w-full items-center gap-3 rounded-md cursor-pointer px-3 py-2 text-sm font-medium transition",
                active
                    ? "bg-blue-100 text-blue-600"
                    : "text-muted-foreground hover:bg-muted hover:text-blue-600",
                isCollapsed && "justify-center mt-[4px]",
            )}
        >
            <Icon className="h-[19px] w-[19px] shrink-0" />
            {!isCollapsed && <span>{label}</span>}
        </button>
    )
}
