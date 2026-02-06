import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

interface FullScreenLoaderProps extends ComponentPropsWithoutRef<"div"> {
    message?: string;
}

export function FullScreenLoader({ message = "Loading...", className, ...props }: FullScreenLoaderProps) {
    return (
        <div
            className={cn(
                "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md transition-all duration-300",
                className
            )}
            {...props}
        >
            <div className="relative flex flex-col items-center justify-center gap-4">
                {/* Orbital Spinner */}
                <div className="relative h-16 w-16">
                    <div className="absolute h-full w-full rounded-full border-4 border-muted opacity-20"></div>
                    <div className="absolute h-full w-full animate-spin rounded-full border-4 border-primary border-t-transparent shadow-sm"></div>
                    <div className="absolute top-1/2 left-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-primary/10"></div>
                </div>

                {/* Loading Text */}
                <div className="flex flex-col items-center animate-pulse">
                    <span className="text-lg font-medium tracking-tight text-foreground">{message}</span>
                    <span className="text-xs text-muted-foreground">Please wait a moment</span>
                </div>
            </div>
        </div>
    );
}
