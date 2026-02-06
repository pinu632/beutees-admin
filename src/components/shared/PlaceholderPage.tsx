import { Construction } from "lucide-react";

interface PlaceholderPageProps {
    title: string;
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
    return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-120px)] text-center animate-in fade-in duration-500">
            <div className="bg-muted/30 p-6 rounded-full mb-6">
                <Construction className="h-12 w-12 text-muted-foreground/50" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight mb-2">{title}</h1>
            <p className="text-muted-foreground max-w-[400px]">
                This page is currently under construction. Check back later for updates.
            </p>
        </div>
    );
}
