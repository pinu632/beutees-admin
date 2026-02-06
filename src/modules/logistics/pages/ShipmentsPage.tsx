import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchSellerOrders, fetchSellerOrderDetails, createShipment, type SellerOrder, type Product } from '@/modules/orders/store/orderSlice';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Truck, Package, Search, CheckCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { ShipmentDetailsSheet } from '../components/ShipmentDetailsSheet';

export default function ShipmentsPage() {
    const dispatch = useAppDispatch();
    const { sellerOrdersList, selectedOrder, loading } = useAppSelector(state => state.orders);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('ready');
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    useEffect(() => {
        const fetchParams: any = {};
        if (activeTab === 'ready') {
            fetchParams.status = 'CONFIRMED';
        } else if (activeTab === 'shipped') {
            fetchParams.status = 'SHIPPED';
        }
        dispatch(fetchSellerOrders(fetchParams));
    }, [dispatch, activeTab]);

    const filteredOrders = sellerOrdersList.filter(item =>
        item.productId
        && (
            item._id.includes(searchTerm) ||
            (typeof item.parentOrderId === 'string' ? item.parentOrderId : item.parentOrderId._id).includes(searchTerm) ||
            item.shippingAddress.fullName.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    const handleOpenSheet = (order: SellerOrder) => {
        dispatch(fetchSellerOrderDetails(order._id));
        setIsSheetOpen(true);
    };

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Shipments</h1>
                    <p className="text-muted-foreground">Manage orders ready for dispatch and logistics.</p>
                </div>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search orders..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <Tabs defaultValue="ready" onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                    <TabsTrigger value="ready">Ready to Ship</TabsTrigger>
                    <TabsTrigger value="shipped">Shipped History</TabsTrigger>
                </TabsList>

                <TabsContent value="ready" className="mt-4">
                    <OrdersTable
                        orders={filteredOrders}
                        loading={loading}
                        type="ready"
                        emptyMessage="No confirmed orders waiting to be shipped."
                        onSelectOrder={handleOpenSheet}
                    />
                </TabsContent>

                <TabsContent value="shipped" className="mt-4">
                    <OrdersTable
                        orders={filteredOrders}
                        loading={loading}
                        type="shipped"
                        emptyMessage="No shipped orders found."
                        onSelectOrder={handleOpenSheet}
                    />
                </TabsContent>
            </Tabs>

            <ShipmentDetailsSheet
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
                shipment={selectedOrder}
            />
        </div>
    );
}

function OrdersTable({ orders, loading, type, emptyMessage, onSelectOrder }: {
    orders: SellerOrder[],
    loading: boolean,
    type: 'ready' | 'shipped',
    emptyMessage: string,
    onSelectOrder: (order: SellerOrder) => void
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {type === 'ready' ? <Package className="h-5 w-5 text-primary" /> : <Truck className="h-5 w-5 text-primary" />}
                    {type === 'ready' ? 'Ready to Ship' : 'Shipped Orders'} ({orders.length})
                </CardTitle>
                <CardDescription>
                    {type === 'ready' ? 'Assign a logistics partner to generate a shipment.' : 'View history of shipped orders.'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="text-center py-8">Loading orders...</div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        {emptyMessage}
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead>Seller</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Logistics Partner</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((item) => (
                                <ShipmentRow key={item._id} item={item} type={type} onSelect={() => onSelectOrder(item)} />
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}


// Separate component for row to manage local state (selected courier, tracking ID)
function ShipmentRow({ item, type, onSelect }: { item: SellerOrder, type: 'ready' | 'shipped', onSelect: () => void }) {
    const dispatch = useAppDispatch();
    const [courier, setCourier] = useState<string>('');
    const [trackingId, setTrackingId] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleShip = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent row click
        if (!courier) {
            toast.error("Please select a logistics partner");
            return;
        }

        // Generate a mock tracking ID if not provided (or require it)
        const trackingNumber = trackingId || `TRK-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        setIsSubmitting(true);
        try {
            await dispatch(createShipment({
                sellerOrderId: item._id,
                courierName: courier,
                trackingNumber
            })).unwrap();

            toast.success("Shipment created successfully!");
        } catch (error: any) {
            toast.error(error || "Failed to create shipment");
        } finally {
            setIsSubmitting(false);
        }
    };

    const LOGISTICS_PARTNERS = [
        "Delhivery",
        "Ecom Express",
        "India Post",
        "BlueDart",
        "Ekart"
    ];

    const address = item.shippingAddress;

    // Attempt to extract tracking info if available in statusHistory or other fields if backend provided it
    // For now, if it's shipped, we might not have that info easily unless we add it to SellerOrder interface.
    // Assuming for now we just show "Shipped" button disabled or status.

    return (
        <TableRow onClick={onSelect} className="cursor-pointer hover:bg-muted/50 transition-colors">
            <TableCell className="font-mono text-xs">
                {item._id.slice(-6).toUpperCase()}
                <div className="text-[10px] text-muted-foreground hover:underline cursor-pointer" title={typeof item.parentOrderId === 'string' ? item.parentOrderId : item.parentOrderId._id}>
                    Ref: {(typeof item.parentOrderId === 'string' ? item.parentOrderId : item.parentOrderId._id).slice(-6)}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded border bg-muted/20 overflow-hidden">
                        {/* Safety check if productId is populated object vs string */}
                        {typeof item.productId === 'object' && (item.productId as Product)?.images?.[0] ? (
                            <img src={(item.productId as Product).images[0]} alt="" className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full w-full flex items-center justify-center bg-gray-100 text-[10px]">Img</div>
                        )}
                    </div>
                    <div className="flex flex-col max-w-[180px]">
                        <span className="font-medium text-sm truncate" title={item.titleSnapshot || (typeof item.productId === 'object' ? (item.productId as Product).title : '')}>
                            {item.titleSnapshot || (typeof item.productId === 'object' ? (item.productId as Product).title : 'Product')}
                        </span>
                        <span className="text-xs text-muted-foreground">Qty: {item.quantity}</span>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col">
                    <span className="text-sm">{item.sellerId?.storeName || 'Unknown Seller'}</span>
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col max-w-[150px]">
                    <span className="text-sm font-medium">{address?.fullName}</span>
                    <span className="text-xs text-muted-foreground truncate" title={`${address?.city}, ${address?.state}`}>
                        {address?.city}, {address?.state}
                    </span>
                </div>
            </TableCell>
            <TableCell onClick={(e) => e.stopPropagation()}>
                {type === 'ready' ? (
                    <div className="space-y-2">
                        <Select value={courier} onValueChange={setCourier}>
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                                <SelectValue placeholder="Select Partner" />
                            </SelectTrigger>
                            <SelectContent>
                                {LOGISTICS_PARTNERS.map(p => (
                                    <SelectItem key={p} value={p}>{p}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {courier && (
                            <Input
                                placeholder="Tracking ID (Optional)"
                                className="h-7 text-xs w-[140px]"
                                value={trackingId}
                                onChange={(e) => setTrackingId(e.target.value)}
                            />
                        )}
                    </div>
                ) : (
                    <div className="text-sm">
                        {/* Placeholder for shipped info, assuming we might need to fetch it or it's not in SellerOrder yet */}
                        <span className="text-green-600 font-medium flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Dispatched
                        </span>
                    </div>
                )}
            </TableCell>
            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                {type === 'ready' ? (
                    <Button
                        size="sm"
                        className="h-8 bg-indigo-600 hover:bg-indigo-700"
                        onClick={handleShip}
                        disabled={isSubmitting || !courier}
                    >
                        {isSubmitting ? (
                            <span className="animate-spin mr-2">⏳</span>
                        ) : (
                            <Truck className="h-3.5 w-3.5 mr-2" />
                        )}
                        Ship
                    </Button>
                ) : (
                    <Button variant="outline" size="sm" className="h-8" onClick={onSelect}>
                        <Eye className="h-3.5 w-3.5 mr-1" /> View
                    </Button>
                )}
            </TableCell>
        </TableRow>
    );
}
