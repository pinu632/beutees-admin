import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { type SellerOrder, type Product, type Shipment, type Order, type TrackingHistory, type StatusHistory } from '@/modules/orders/store/orderSlice';
import { Badge } from "@/components/ui/badge";
import { Package, MapPin, Truck, User, Phone, CreditCard, Store, Mail } from 'lucide-react';
import { ScrollArea } from "@/components/ui/scroll-area";

interface ShipmentDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    shipment: SellerOrder | null;
}

export function ShipmentDetailsSheet({ open, onOpenChange, shipment }: ShipmentDetailsSheetProps) {
    if (!shipment) return null;

    // const [isReturnSheetOpen, setIsReturnSheetOpen] = useState(false);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PLACED': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'CONFIRMED': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
            case 'SHIPPED': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'DELIVERED': return 'bg-green-100 text-green-800 border-green-200';
            case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    // Determine which history to show using type guard
    type HistoryItem = TrackingHistory | StatusHistory;
    let trackingHistory: HistoryItem[] = [];
    let courierInfo = { name: 'Not Assigned', tracking: 'N/A' };

    const shipmentData = shipment.shipmentId;

    // Check if shipmentId is an object (Shipment) and has trackingHistory
    if (shipmentData && typeof shipmentData !== 'string') {
        const shipObj = shipmentData as Shipment;
        if (shipObj.trackingHistory) {
            trackingHistory = [...shipObj.trackingHistory].sort((a, b) =>
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );
        }
        courierInfo = { name: shipObj.courierName, tracking: shipObj.trackingNumber };
    } else {
        // Fallback to order status history
        trackingHistory = [...(shipment.statusHistory || [])].sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );
    }

    const parentOrder = typeof shipment.parentOrderId === 'object' ? (shipment.parentOrderId as Order) : null;
    const parentOrderIdString = typeof shipment.parentOrderId === 'string' ? shipment.parentOrderId : shipment.parentOrderId._id;

    // Safely access customer info from parent order if populated, else use placeholders or shipping address name
    // The sample response shows parentOrderId.userId as an object with name, email phone
    // But our Order interface defines userId as string.
    // We'll try to use shipping address as the primary source for customer contact if userId isn't populated as object in our types yet.
    // However, looking at the sample, parentOrderId.userId IS populated. 
    // For now, let's rely on what we have typed.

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

                <ScrollArea className="flex-1 bg-gray-50/50">
                    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* LEFT COLUMN */}
                        <div className="space-y-6">

                            {/* Product Info Card */}
                            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                <div className="bg-orange-50/50 px-4 py-3 border-b border-orange-100 flex items-center gap-2">
                                    <Package className="h-4 w-4 text-orange-600" />
                                    <h3 className="font-semibold text-orange-900">Product Details</h3>
                                </div>
                                <div className="p-4 flex gap-4">
                                    <div className="h-24 w-24 rounded-lg overflow-hidden bg-gray-100 border shrink-0">
                                        {typeof shipment.productId === 'object' && (shipment.productId as Product)?.images?.[0] ? (
                                            <img
                                                src={(shipment.productId as Product).images[0]}
                                                alt={(shipment.productId as Product).title}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">No Image</div>
                                        )}
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <h4 className="font-medium text-base leading-tight">
                                            {shipment.titleSnapshot || (typeof shipment.productId === 'object' ? (shipment.productId as Product).title : 'Product Item')}
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-muted-foreground">Price</span>
                                                <span className="font-medium">₹{shipment.price}</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs text-muted-foreground">Quantity</span>
                                                <span className="font-medium">x{shipment.quantity}</span>
                                            </div>
                                            <div className="flex flex-col col-span-2 border-t pt-2 mt-1">
                                                <span className="text-xs text-muted-foreground">Total Seller Amount</span>
                                                <span className="font-bold text-green-700">₹{shipment.sellerAmount}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Shipping Address Card */}
                            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                <div className="bg-blue-50/50 px-4 py-3 border-b border-blue-100 flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-blue-600" />
                                    <h3 className="font-semibold text-blue-900">Shipping Address</h3>
                                </div>
                                <div className="p-4 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p className="font-medium text-sm">{shipment.shippingAddress.fullName}</p>
                                            <p className="text-xs text-muted-foreground capitalize">{shipment.shippingAddress.type} Address</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                        <div className="text-sm text-muted-foreground leading-relaxed">
                                            <p>{shipment.shippingAddress.addressLine1}</p>
                                            {shipment.shippingAddress.addressLine2 && <p>{shipment.shippingAddress.addressLine2}</p>}
                                            <p>{shipment.shippingAddress.city}, {shipment.shippingAddress.state}</p>
                                            <p>{shipment.shippingAddress.pincode}, {shipment.shippingAddress.country}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <p className="text-sm font-mono">{shipment.shippingAddress.phone}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Seller & Order Details Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Seller Info */}
                                <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                    <div className="bg-purple-50/50 px-4 py-3 border-b border-purple-100 flex items-center gap-2">
                                        <Store className="h-4 w-4 text-purple-600" />
                                        <h3 className="font-semibold text-purple-900">Seller Info</h3>
                                    </div>
                                    <div className="p-4 space-y-2 text-sm">
                                        <div>
                                            <span className="text-xs text-muted-foreground">Store Name</span>
                                            <p className="font-medium">{shipment.sellerId?.storeName || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">Email</span>
                                            <p className="flex items-center gap-1.5 truncate"><Mail className="h-3 w-3" /> {shipment.sellerId?.email}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">City</span>
                                            <p>{shipment.sellerId?.address?.city || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Order & Payment Info */}
                                <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                    <div className="bg-emerald-50/50 px-4 py-3 border-b border-emerald-100 flex items-center gap-2">
                                        <CreditCard className="h-4 w-4 text-emerald-600" />
                                        <h3 className="font-semibold text-emerald-900">Payment Info</h3>
                                    </div>
                                    <div className="p-4 space-y-2 text-sm">
                                        <div>
                                            <span className="text-xs text-muted-foreground">Order Ref</span>
                                            <p className="font-mono text-xs">{parentOrderIdString}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">Payment Method</span>
                                            <p className="font-medium">{shipment.payment?.method || parentOrder?.paymentMethod || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-muted-foreground">Payment Status</span>
                                            <Badge variant="secondary" className="text-[10px] mt-0.5 h-5">
                                                {shipment.payment?.status || parentOrder?.paymentStatus || 'Unknown'}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>


                        {/* RIGHT COLUMN */}
                        <div className="space-y-6">

                            {/* Tracking Timeline Card */}
                            <div className="bg-white rounded-xl border shadow-sm overflow-hidden h-full flex flex-col">
                                <div className="bg-indigo-50/50 px-4 py-3 border-b border-indigo-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Truck className="h-4 w-4 text-indigo-600" />
                                        <h3 className="font-semibold text-indigo-900">Shipment Tracking</h3>
                                    </div>
                                    <div className="text-xs text-right">
                                        <p className="font-medium text-indigo-900">{courierInfo.name}</p>
                                        <p className="font-mono text-muted-foreground">{courierInfo.tracking}</p>
                                    </div>
                                </div>
                                <div className="p-6 flex-1">
                                    <div className="relative border-l-2 border-indigo-100 pl-8 space-y-8 ml-2">
                                        {trackingHistory.length === 0 && (
                                            <div className="text-sm text-muted-foreground italic">
                                                No tracking updates available yet.
                                            </div>
                                        )}
                                        {trackingHistory.map((history, index) => {
                                            const isTracking = 'timestamp' in history;
                                            const date = isTracking ? (history as TrackingHistory).timestamp : (history as StatusHistory).date;
                                            const location = isTracking ? (history as TrackingHistory).location : null;
                                            const remark = isTracking ? (history as TrackingHistory).remark : null;

                                            return (
                                                <div key={history._id || index} className="relative group">
                                                    <span className={`absolute -left-[41px] top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white ring-2 ${index === 0 ? 'bg-indigo-600 ring-indigo-100' : 'bg-gray-200 ring-transparent'}`}>
                                                        <div className={`h-2 w-2 rounded-full ${index === 0 ? 'bg-white' : 'bg-gray-400'}`} />
                                                    </span>
                                                    <div className="flex flex-col gap-1">
                                                        <span className={`font-semibold text-sm ${index === 0 ? 'text-indigo-900' : 'text-gray-700'}`}>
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
