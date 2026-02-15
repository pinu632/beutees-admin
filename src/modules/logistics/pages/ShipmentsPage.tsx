import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { createShipment } from '@/modules/orders/store/orderSlice';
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
import { ShipmentDetailsSheet, type ReadyToShipOrder } from '../components/ShipmentDetailsSheet';
import { useQuery } from '@apollo/client/react';
import { GET_READY_TO_SHIP_ORDERS } from '@/modules/orders/graphql/queries';

export default function ShipmentsPage() {

    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('ready');
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [selectedShipment, setSelectedShipment] = useState<ReadyToShipOrder | null>(null);

    const { data, loading } = useQuery(GET_READY_TO_SHIP_ORDERS, {
        variables: { status: activeTab === 'ready' ? 'CONFIRMED' : 'PACKED' },
    });

    //@ts-ignore
    const sellerOrders = data?.allSellerOrders?.data || [];

    const filteredOrders = sellerOrders.filter((item: any) =>
        item._id.includes(searchTerm) ||
        item.parentOrderId.includes(searchTerm) ||
        item.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.items?.[0]?.product?.seller?.storeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.items?.[0]?.titleSnapshot?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpenSheet = (order: any) => {
        setSelectedShipment(order);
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
                shipment={selectedShipment}
            />
        </div>
    );
}

function OrdersTable({ orders, loading, type, emptyMessage, onSelectOrder }: {
    orders: any[],
    loading: boolean,
    type: 'ready' | 'shipped',
    emptyMessage: string,
    onSelectOrder: (order: any) => void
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
                                <TableHead>Items</TableHead>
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
function ShipmentRow({ item, type, onSelect }: { item: any, type: 'ready' | 'shipped', onSelect: () => void }) {
    const dispatch = useAppDispatch();
    const [courier, setCourier] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleShip = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent row click
        if (!courier) {
            toast.error("Please select a logistics partner");
            return;
        }

        const parentOrderId = typeof item.parentOrderId === 'string'
            ? item.parentOrderId
            : item.parentOrderId?._id;
        const sellerId = item.items?.[0]?.product?.seller?._id;

        if (!parentOrderId || !sellerId) {
            toast.error("Missing order metadata required to create shipment");
            return;
        }

        setIsSubmitting(true);
        try {
            await dispatch(createShipment({
                sellerOrderId: item._id,
                courierName: courier,
                parentOrderId,
                sellerId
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

    // const address = item.shippingAddress;

    // Attempt to extract tracking info if available in statusHistory or other fields if backend provided it
    // For now, if it's shipped, we might not have that info easily unless we add it to SellerOrder interface.
    // Assuming for now we just show "Shipped" button disabled or status.

    return (
        <TableRow onClick={onSelect} className="cursor-pointer hover:bg-muted/50 transition-colors">
            <TableCell className="font-mono text-xs">
                {item._id.slice(-6).toUpperCase()}
                <div className="text-[10px] text-muted-foreground hover:underline cursor-pointer" title={item.parentOrderId}>
                    Ref: {item.parentOrderId.slice(-6).toUpperCase()}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col gap-1.5 py-1">
                    {item.items?.map((subItem: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 group/item">
                            <div className="h-8 w-8 rounded border bg-muted/20 overflow-hidden shrink-0">
                                {subItem.product?.images?.[0] ? (
                                    <img src={subItem.product.images[0]} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center bg-gray-50 text-[10px] text-muted-foreground">Img</div>
                                )}
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-xs font-medium truncate w-[140px]" title={subItem.titleSnapshot}>
                                    {subItem.titleSnapshot}
                                </span>
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                    <span>Qty: {subItem.quantity}</span>
                                    {subItem.product?.brandId?.name && (
                                        <span className="bg-muted px-1 rounded">{subItem.product.brandId.name}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col">
                    <span className="text-sm font-medium">
                        {item.items?.[0]?.product?.seller?.storeName || 'Unknown Seller'}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                        {item.items?.[0]?.product?.seller?.address?.city || 'N/A'}
                    </span>
                </div>
            </TableCell>
            <TableCell>
                <div className="flex flex-col max-w-[150px]">
                    <span className="text-sm font-medium">{item.user?.name || 'N/A'}</span>
                    <span className="text-[10px] text-muted-foreground truncate" title={item.user?.email}>
                        {item.user?.email || 'N/A'}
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
