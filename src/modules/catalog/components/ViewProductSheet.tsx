import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCT } from '../graphql/queries';
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ViewProductSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: any | null; // Allow initial partial data, but we'll fetch full
}

export function ViewProductSheet({ open, onOpenChange, product: initialProduct }: ViewProductSheetProps) {
    const { data, loading, error } = useQuery(GET_PRODUCT, {
        variables: { id: initialProduct?._id },
        skip: !initialProduct?._id,
    });

    //@ts-ignore
    const product = data?.product || initialProduct;

    if (!product) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-[800px] sm:w-[800px] p-0">
                <ScrollArea className="h-full max-h-screen p-6">
                    <SheetHeader>
                        <SheetTitle>Product Details</SheetTitle>
                    </SheetHeader>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
                        {/* Column 1: Image & Gallery */}
                        <div className="space-y-4">
                            <div className="aspect-square w-full rounded-lg overflow-hidden bg-muted border">
                                <img
                                    src={product.images?.[0] || "https://placehold.co/400x400?text=No+Image"}
                                    alt={product.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            {product.images?.length > 1 && (
                                <div className="grid grid-cols-4 gap-2">
                                    {product.images.map((img: string, i: number) => (
                                        <div key={i} className="aspect-square rounded-md overflow-hidden border bg-muted">
                                            <img src={img} alt={`Gallery ${i}`} className="h-full w-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}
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
                                    <span>{product.brandId?.name || 'Unknown Brand'}</span>
                                    <span>•</span>
                                    <span>{product.categoryId?.name || 'Uncategorized'}</span>
                                </div>
                                <div className="mt-2 text-xl font-semibold text-primary flex gap-2 items-end">
                                    <span>₹{product.price?.toFixed(2)}</span>
                                    {product.discountPrice && (
                                        <span className="text-sm text-muted-foreground line-through decoration-red-500">
                                            ₹{product.discountPrice?.toFixed(2)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            {loading ? (
                                <div className="text-center py-4 text-muted-foreground">Loading details...</div>
                            ) : error ? (
                                <div className="text-red-500 text-sm">Failed to load additional details.</div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Description */}
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-sm">Description</h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {product.description}
                                        </p>
                                    </div>

                                    {/* Ingredients & How to Use */}
                                    {(product.ingredients?.length > 0 || product.howToUse) && (
                                        <div className="space-y-4">
                                            {product.ingredients?.length > 0 && (
                                                <div>
                                                    <h3 className="font-semibold text-sm mb-1">Ingredients</h3>
                                                    <div className="flex flex-wrap gap-1">
                                                        {product.ingredients.map((ing: string, i: number) => (
                                                            <Badge key={i} variant="outline" className="text-xs">{ing}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {product.howToUse && (
                                                <div>
                                                    <h3 className="font-semibold text-sm mb-1">How to Use</h3>
                                                    <p className="text-sm text-muted-foreground">{product.howToUse}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Skin Type & Tags */}
                                    {(product.skinType?.length > 0 || product.tags?.length > 0) && (
                                        <div className="space-y-4">
                                            {product.skinType?.length > 0 && (
                                                <div>
                                                    <h3 className="font-semibold text-sm mb-1">Skin Type</h3>
                                                    <div className="flex flex-wrap gap-1">
                                                        {product.skinType.map((st: string, i: number) => (
                                                            <Badge key={i} variant="secondary" className="text-xs capitalize">{st}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {product.tags?.length > 0 && (
                                                <div>
                                                    <h3 className="font-semibold text-sm mb-1">Tags</h3>
                                                    <div className="flex flex-wrap gap-1">
                                                        {product.tags.map((tag: string, i: number) => (
                                                            <Badge key={i} variant="outline" className="text-xs bg-muted/50">#{tag}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Seller Info */}
                                    {product.seller && (
                                        <>
                                            <Separator />
                                            <div className="space-y-2">
                                                <h3 className="font-semibold text-sm">Seller Information</h3>
                                                <div className="text-sm bg-muted/30 p-3 rounded-md space-y-1">
                                                    <div className="font-medium">{product.seller.storeName}</div>
                                                    <div className="text-muted-foreground">{product.seller.ownerName}</div>
                                                    <div className="text-muted-foreground text-xs">
                                                        {product.seller.address?.city}, {product.seller.address?.state}
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}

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
                                        <div className="space-y-1">
                                            <span className="text-xs text-muted-foreground">Seller ID</span>
                                            <div className="font-medium text-xs font-mono truncate" title={product.sellerId}>{product.sellerId}</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
