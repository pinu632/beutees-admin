import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchInventory, type InventoryItem } from '../store/inventorySlice';
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { EditInventorySheet } from '../components/EditInventorySheet';
import { RefreshCw, MapPin, Package } from 'lucide-react';

export default function InventoryPage() {
    const dispatch = useAppDispatch();
    // @ts-ignore - Ignoring type check for now until store type is fully updated
    const { items: inventory, loading, error } = useAppSelector((state) => state.inventory);

    // Use local state for immediate interaction, although Redux is source of truth
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

    useEffect(() => {
        dispatch(fetchInventory({}));
    }, [dispatch]);

    const handleRefresh = () => {
        dispatch(fetchInventory({}));
    };

    return (
        <div className="p-8 space-y-6 bg-muted/30 min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Inventory</h1>
                    <p className="text-muted-foreground text-sm">
                        Monitor stock levels and warehouse distribution.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleRefresh} disabled={loading}>
                        <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-background border rounded-xl shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="w-[80px]">Product</TableHead>
                            <TableHead>Details</TableHead>
                            <TableHead>Seller</TableHead>
                            <TableHead>Stock Status</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading && inventory.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    Loading inventory...
                                </TableCell>
                            </TableRow>
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-red-500">
                                    {error}
                                </TableCell>
                            </TableRow>
                        ) : inventory.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    No inventory records found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            inventory.map((item: InventoryItem) => (
                                <TableRow
                                    key={item._id}
                                    className="hover:bg-muted/40 transition-colors cursor-pointer group"
                                    onClick={() => setSelectedItem(item)}
                                >
                                    <TableCell>
                                        <div className="h-12 w-12 rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                                            <img
                                                src={item.productId?.images?.[0] || "https://placehold.co/48x48?text=Product"}
                                                alt={item.productId?.title}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{item.productId?.title}</div>
                                        <div className="text-xs text-muted-foreground">Variant: {item.variantId || 'Default'}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium text-sm">{item.sellerId?.storeName}</div>
                                        <div className="text-xs text-muted-foreground">{item.sellerId?.address?.city}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Package className="h-3 w-3 text-muted-foreground" />
                                                <span className="font-medium">{item.currentStock}</span>
                                                <span className="text-muted-foreground text-xs">Available</span>
                                            </div>
                                            {item.reservedStock > 0 && (
                                                <div className="flex items-center gap-2 text-xs text-amber-600">
                                                    <span className="w-3" /> {/* Spacer */}
                                                    <span>{item.reservedStock} Reserved</span>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <MapPin className="h-3 w-3" />
                                            {item.warehouseLocation}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            Edit
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <EditInventorySheet
                open={!!selectedItem}
                onOpenChange={(open) => !open && setSelectedItem(null)}
                item={selectedItem}
            />
        </div>
    );
}
