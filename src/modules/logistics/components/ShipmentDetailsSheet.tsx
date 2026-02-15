import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useQuery } from "@apollo/client/react";
import { type Shipment, type TrackingHistory } from '@/modules/orders/store/orderSlice';
import { GET_SHIPMENT_TRACKING } from "@/modules/orders/graphql/queries";
import { Badge } from "@/components/ui/badge";
import { Package, MapPin, Truck, User, Phone, Store } from 'lucide-react';
import { ScrollArea } from "@/components/ui/scroll-area";

type LocalStatusHistory = {
    status: string;
    date: string;
    _id?: string;
};

type ShipmentHistoryItem = {
    status: string;
    timestamp: string;
    location?: string;
    remark?: string;
    _id?: string;
};

type HistoryItem = TrackingHistory | LocalStatusHistory | ShipmentHistoryItem;

type ShipmentTrackingResponse = {
    shipmentTracking?: {
        orderId: string;
        orderItemId: string;
        status: string;
        trackingNumber: string;
        courierName: string;
        estimatedDelivery?: string;
        shipmentHistory?: {
            status: string;
            timestamp: string;
            location?: string;
        }[];
    } | null;
};

export interface ReadyToShipOrder {
    _id: string;
    parentOrderId: string | { _id: string };
    parentOrder?: {
        shippingAddress: {
            fullName: string;
            addressLine1: string;
            addressLine2?: string;
            city: string;
            state: string;
            country: string;
            pincode: string;
            phone: string;
            type: string;
        };
    };
    userId: string;
    items: {
        productId: string;
        titleSnapshot: string;
        priceSnapshot: number;
        quantity: number;
        variantId?: string;
        product: {
            brandId: { name: string };
            seller: {
                _id?: string;
                storeName: string;
                ownerName: string;
                address: {
                    city: string;
                    state: string;
                };
            };
            images: string[];
        };
    }[];
    statusHistory: LocalStatusHistory[];
    status: string;
    createdAt: string;
    user?: {
        name: string;
        email: string;
    };
    shipmentId?: string | Shipment;
}

interface ShipmentDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    shipment: ReadyToShipOrder | null;
}

export function ShipmentDetailsSheet({ open, onOpenChange, shipment }: ShipmentDetailsSheetProps) {
    if (!shipment) return null;

    // const [isReturnSheetOpen, setIsReturnSheetOpen] = useState(false);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PLACED': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/50';
            case 'CONFIRMED': return 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800/50';
            case 'SHIPPED': return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/50';
            case 'DELIVERED': return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800/50';
            case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/50';
            default: return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800/60 dark:text-gray-200 dark:border-gray-700';
        }
    };

    const parentOrderIdString = typeof shipment.parentOrderId === 'string'
        ? shipment.parentOrderId
        : shipment.parentOrderId._id;

    const shouldFetchShipmentTracking = shipment.status === 'PACKED';
    const { data: shipmentTrackingData } = useQuery<ShipmentTrackingResponse>(GET_SHIPMENT_TRACKING, {
        variables: {
            orderId: shipment.parentOrderId,
            orderItemId: shipment._id,
        },
        skip: !open || !shouldFetchShipmentTracking,
        fetchPolicy: "network-only",
    });

    const shipmentData = shipment.shipmentId;
    let trackingHistory: HistoryItem[] = [];
    let courierInfo = { name: 'Not Assigned', tracking: 'N/A' };

    if (shipmentData && typeof shipmentData !== 'string') {
        const shipObj = shipmentData;
        if (shipObj.trackingHistory) {
            trackingHistory = [...shipObj.trackingHistory].sort((a, b) =>
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );
        }
        courierInfo = { name: shipObj.courierName, tracking: shipObj.trackingNumber };
    } else {
        trackingHistory = [...(shipment.statusHistory || [])].sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );
    }

    const apiShipmentTracking = shipmentTrackingData?.shipmentTracking;
    if (apiShipmentTracking) {
        courierInfo = {
            name: apiShipmentTracking.courierName || courierInfo.name,
            tracking: apiShipmentTracking.trackingNumber || courierInfo.tracking,
        };

        if (apiShipmentTracking.shipmentHistory?.length) {
            trackingHistory = [...apiShipmentTracking.shipmentHistory].sort((a, b) =>
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );
        }
    }

    const shippingAddress = shipment.parentOrder?.shippingAddress;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-2xl lg:max-w-[1000px] flex flex-col p-0 theme-sheet overflow-y-scroll">
                <SheetHeader className="p-6 pb-4 border-b bg-muted/5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <SheetTitle className="text-xl font-bold flex items-center gap-2">
                                Order #{shipment._id.slice(-6).toUpperCase()}
                                <Badge variant="outline" className={getStatusColor(shipment.status)}>
                                    {shipment.status}
                                </Badge>
                            </SheetTitle>
                            <SheetDescription>
                                Placed on {new Date(shipment.createdAt).toLocaleDateString()}
                            </SheetDescription>
                        </div>
                        <div className="flex gap-2">
                            {/* Return functionality to be implemented */}
                        </div>
                    </div>
                </SheetHeader>

                <ScrollArea className="flex-1 bg-muted/20 dark:bg-muted/10">
                    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* LEFT COLUMN */}
                        <div className="space-y-6">

                            {/* Products Info Card */}
                            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                                <div className="bg-orange-50/60 dark:bg-orange-950/30 px-4 py-3 border-b border-orange-100 dark:border-orange-900/40 flex items-center gap-2">
                                    <Package className="h-4 w-4 text-orange-600" />
                                    <h3 className="font-semibold text-orange-900 dark:text-orange-300">Items in Shipment</h3>
                                </div>
                                <div className="divide-y">
                                    {shipment.items?.map((item, idx: number) => (
                                        <div key={idx} className="p-4 flex gap-4 text-left">
                                            <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                                                {item.product?.images?.[0] ? (
                                                    <img
                                                        src={item.product.images[0]}
                                                        alt={item.titleSnapshot}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="h-full w-full flex items-center justify-center text-[10px] text-muted-foreground">No Image</div>
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <h4 className="font-medium text-sm leading-tight">
                                                    {item.titleSnapshot}
                                                </h4>
                                                <div className="flex items-center gap-4 text-xs">
                                                    <div className="flex flex-col">
                                                        <span className="text-muted-foreground">Price</span>
                                                        <span className="font-medium">₹{item.priceSnapshot}</span>
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-muted-foreground">Quantity</span>
                                                        <span className="font-medium">x{item.quantity}</span>
                                                    </div>
                                                    <div className="flex flex-col ml-auto text-right">
                                                        <span className="text-muted-foreground">Subtotal</span>
                                                        <span className="font-bold text-foreground">₹{item.priceSnapshot * item.quantity}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Shipping Address Card */}
                            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden text-left">
                                <div className="bg-blue-50/60 dark:bg-blue-950/30 px-4 py-3 border-b border-blue-100 dark:border-blue-900/40 flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-blue-600" />
                                    <h3 className="font-semibold text-blue-900 dark:text-blue-300">Shipping Address</h3>
                                </div>
                                <div className="p-4 space-y-3">
                                    {shippingAddress ? (
                                        <>
                                            <div className="flex items-start gap-3">
                                                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                                                <div>
                                                    <p className="font-medium text-sm">{shippingAddress.fullName}</p>
                                                    <p className="text-xs text-muted-foreground capitalize">{shippingAddress.type} Address</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                                <div className="text-sm text-muted-foreground leading-relaxed">
                                                    <p>{shippingAddress.addressLine1}</p>
                                                    {shippingAddress.addressLine2 && <p>{shippingAddress.addressLine2}</p>}
                                                    <p>{shippingAddress.city}, {shippingAddress.state}</p>
                                                    <p>{shippingAddress.pincode}, {shippingAddress.country}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Phone className="h-4 w-4 text-muted-foreground" />
                                                <p className="text-sm font-mono">{shippingAddress.phone}</p>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-sm text-muted-foreground py-4 text-center">
                                            Address information not available.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Seller & Order Details Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Seller Info */}
                                <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                                    <div className="bg-purple-50/60 dark:bg-purple-950/30 px-4 py-3 border-b border-purple-100 dark:border-purple-900/40 flex items-center gap-2">
                                        <Store className="h-4 w-4 text-purple-600" />
                                        <h3 className="font-semibold text-purple-900 dark:text-purple-300">Seller Info</h3>
                                    </div>
                                    <div className="p-4 space-y-2 text-sm text-left">
                                        <div>
                                            <span className="text-xs text-muted-foreground">Store Name</span>
                                            <p className="font-medium">{shipment.items?.[0]?.product?.seller?.storeName || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">Owner</span>
                                            <p className="font-medium">{shipment.items?.[0]?.product?.seller?.ownerName || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">City</span>
                                            <p>{shipment.items?.[0]?.product?.seller?.address?.city || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Customer Details */}
                                <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                                    <div className="bg-emerald-50/60 dark:bg-emerald-950/30 px-4 py-3 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center gap-2">
                                        <User className="h-4 w-4 text-emerald-600" />
                                        <h3 className="font-semibold text-emerald-900 dark:text-emerald-300">Customer Details</h3>
                                    </div>
                                    <div className="p-4 space-y-2 text-sm text-left">
                                        <div>
                                            <span className="text-xs text-muted-foreground">Name</span>
                                            <p className="font-medium">{shipment.user?.name || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">Email</span>
                                            <p className="font-medium truncate">{shipment.user?.email || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">Order Ref</span>
                                            <p className="font-mono text-xs truncate" title={parentOrderIdString}>{parentOrderIdString}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>


                        {/* RIGHT COLUMN */}
                        <div className="space-y-6">

                            {/* Tracking Timeline Card */}
                            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden h-full flex flex-col">
                                <div className="bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-3 border-b border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Truck className="h-4 w-4 text-indigo-600" />
                                        <h3 className="font-semibold text-indigo-900 dark:text-indigo-300">Shipment Tracking</h3>
                                    </div>
                                    <div className="text-xs text-right">
                                        <p className="font-medium text-indigo-900 dark:text-indigo-300">{courierInfo.name}</p>
                                        <p className="font-mono text-muted-foreground">{courierInfo.tracking}</p>
                                        {apiShipmentTracking?.estimatedDelivery && (
                                            <p className="text-muted-foreground">
                                                ETA {new Date(apiShipmentTracking.estimatedDelivery).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="p-6 flex-1">
                                    <div className="relative border-l-2 border-indigo-100 dark:border-indigo-900/40 pl-8 space-y-8 ml-2">
                                        {trackingHistory.length === 0 && (
                                            <div className="text-sm text-muted-foreground italic">
                                                No tracking updates available yet.
                                            </div>
                                        )}
                                        {trackingHistory.map((history, index) => {
                                            const isTracking = 'timestamp' in history;
                                            const date = isTracking ? history.timestamp : history.date;
                                            const location = isTracking && 'location' in history ? history.location : null;
                                            const remark = isTracking && 'remark' in history ? history.remark : null;

                                            return (
                                                <div key={history._id || index} className="relative group">
                                                    <span className={`absolute -left-[41px] top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background ring-2 ${index === 0 ? 'bg-indigo-600 ring-indigo-100 dark:ring-indigo-900/50' : 'bg-muted ring-transparent'}`}>
                                                        <div className={`h-2 w-2 rounded-full ${index === 0 ? 'bg-white' : 'bg-muted-foreground/60'}`} />
                                                    </span>
                                                    <div className="flex flex-col gap-1">
                                                        <span className={`font-semibold text-sm ${index === 0 ? 'text-indigo-900 dark:text-indigo-300' : 'text-foreground/80'}`}>
                                                            {history.status}
                                                        </span>
                                                        {location && (
                                                            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                                                <MapPin className="h-3 w-3" /> {location}
                                                            </span>
                                                        )}
                                                        {remark && (
                                                            <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded w-fit">
                                                                {remark}
                                                            </span>
                                                        )}
                                                        <span className="text-xs text-muted-foreground font-mono mt-0.5">
                                                            {new Date(date).toLocaleString(undefined, {
                                                                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                            })}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet >
    );
}
