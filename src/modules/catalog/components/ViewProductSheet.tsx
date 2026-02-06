import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import type { Product } from '../store/productSlice';
import { Separator } from "@/components/ui/separator";

interface ViewProductSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: Product | null;
}

export function ViewProductSheet({ open, onOpenChange, product }: ViewProductSheetProps) {
    if (!product) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="overflow-y-auto w-full sm:max-w-[800px] sm:w-[800px]">
                <SheetHeader>
                    <SheetTitle>Product Details</SheetTitle>
                </SheetHeader>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Column 1: Image */}
                    <div className="aspect-square w-full rounded-lg overflow-hidden bg-muted border sticky top-6">
                        <img
                            src={product.images?.[0] || "https://placehold.co/400x400?text=No+Image"}
                            alt={product.title}
                            className="h-full w-full object-cover"
                        />
                    </div>

                    {/* Column 2: Details */}
                    <div className="space-y-6">
                        {/* Header Info */}
                        <div>
                            <div className="flex justify-between items-start gap-2">
                                <h2 className="text-2xl font-bold leading-tight">{product.title}</h2>
                                <Badge variant={product.isActive ? "default" : "secondary"} className="shrink-0">
                                    {product.isActive ? "Active" : "Draft"}
                                </Badge>
                            </div>
                            <div className="flex gap-2 text-sm text-muted-foreground mt-1">
                                <span>{(product.brandId as any)?.name || 'Unknown Brand'}</span>
                                <span>•</span>
                                <span>{(product.categoryId as any)?.name || 'Uncategorized'}</span>
                            </div>
                            <div className="mt-2 text-xl font-semibold text-primary">
                                ₹{product.price?.toFixed(2)}
                            </div>
                        </div>

                        <Separator />

                        {/* Description */}
                        <div className="space-y-2">
                            <h3 className="font-semibold text-sm">Description</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        <Separator />

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
                            <div className="space-y-1">
                                <span className="text-xs text-muted-foreground">Rating</span>
                                <div className="font-medium flex items-center gap-1">
                                    {product.ratingAverage || 0} / 5.0
                                    <span className="text-xs text-muted-foreground">({product.ratingCount || 0})</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs text-muted-foreground">Product ID</span>
                                <div className="font-medium text-xs font-mono truncate" title={product._id}>{product._id}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
