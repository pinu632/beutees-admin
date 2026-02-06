type SidebarSectionProps = {
    title: string
}

export function SidebarSection({ title }: SidebarSectionProps) {
    return (
        <p className="px-3 pt-4 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {title}
        </p>
    )
}
