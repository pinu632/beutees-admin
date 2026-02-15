import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useAppDispatch } from '@/store/hooks';
import { updateInventory, updateStock, type InventoryItem } from '../store/inventorySlice';

interface EditInventorySheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    item: InventoryItem | null;
}

interface InventoryFormData {
    currentStock: number;
    reservedStock: number;
    warehouseLocation: string;
}

export function EditInventorySheet({ open, onOpenChange, item }: EditInventorySheetProps) {
    const dispatch = useAppDispatch();
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<InventoryFormData>();

    useEffect(() => {
        if (item) {
            reset({
                currentStock: item.currentStock,
                reservedStock: item.reservedStock,
                warehouseLocation: item.warehouseLocation,
            });
        }
    }, [item, reset]);

    const onSubmit = async (data: InventoryFormData) => {
        if (!item) return;

        try {
            const promises = [];

            // Check if stock changed
            const newStock = Number(data.currentStock);
            const currentStock = item.currentStock;

            if (newStock !== currentStock) {
                const diff = newStock - currentStock;
                const type = diff > 0 ? 'increment' : 'decrement';
                const change = Math.abs(diff);

                promises.push(dispatch(updateStock({
                    id: item._id,
                    change,
                    type,
                  
                })).unwrap());
            }

            // Check if other fields changed (warehouseLocation, reservedStock)
            // Note: reservedStock logic might also need special handling but assuming updateInventory handles it or it's just a field for now.
            // Only update if changed to avoid unnecessary calls? Or just always update for simplicity.
            if (data.warehouseLocation !== item.warehouseLocation || Number(data.reservedStock) !== item.reservedStock) {
                promises.push(dispatch(updateInventory({
                    id: item._id,
                    data: {
                        reservedStock: Number(data.reservedStock),
                        warehouseLocation: data.warehouseLocation,
                    }
                })).unwrap());
            }

            await Promise.all(promises);
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to update inventory:', error);
        }
    };

    if (!item) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="overflow-y-auto w-[400px] sm:w-[540px]">
                <SheetHeader>
                    <SheetTitle>Edit Inventory</SheetTitle>
                    <SheetDescription>
                        Update stock levels and location for <span className="font-semibold">{item.productId.title}</span>
                    </SheetDescription>
                </SheetHeader>

                <div className="mt-6 flex flex-col gap-4">
                    {/* Read-only Info */}
                    <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/30">
                        <div className="h-16 w-16 rounded overflow-hidden bg-background border flex-shrink-0">
                            <img
                                src={item.productId.images?.[0] || 'https://placehold.co/100'}
                                alt={item.productId.title}
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div>
                            <p className="font-medium text-sm">{item.productId.title}</p>
                            <p className="text-xs text-muted-foreground">Seller: {item.sellerId.storeName}</p>
                            <p className="text-xs text-muted-foreground">{item.sellerId.address?.city}, {item.sellerId.address?.state}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label htmlFor="currentStock" className="text-sm font-medium">Current Stock</label>
                                <Input
                                    id="currentStock"
                                    type="number"
                                    min="0"
                                    {...register("currentStock", { required: "Required", min: 0 })}
                                />
                                {errors.currentStock && <span className="text-red-500 text-xs">{errors.currentStock.message}</span>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="reservedStock" className="text-sm font-medium">Reserved Stock</label>
                                <Input
                                    id="reservedStock"
                                    type="number"
                                    min="0"
                                    {...register("reservedStock", { required: "Required", min: 0 })}
                                />
                                {errors.reservedStock && <span className="text-red-500 text-xs">{errors.reservedStock.message}</span>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="warehouseLocation" className="text-sm font-medium">Warehouse Location</label>
                            <Input
                                id="warehouseLocation"
                                {...register("warehouseLocation", { required: "Location is required" })}
                                placeholder="E.g. Pune, Maharashtra"
                            />
                            {errors.warehouseLocation && <span className="text-red-500 text-xs">{errors.warehouseLocation.message}</span>}
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </div>
            </SheetContent>
        </Sheet>
    );
}
