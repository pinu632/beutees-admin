import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { type Order, type OrderItem, updateOrderStatus } from '../store/orderSlice';
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Package, MapPin, CreditCard, Building2, MoreVertical, CheckCircle, Truck, XCircle, Clock } from 'lucide-react';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppDispatch } from '@/store/hooks';

interface OrderDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    order: Order | null;
}

export function OrderDetailsSheet({ open, onOpenChange, order }: OrderDetailsSheetProps) {
    const dispatch = useAppDispatch();

    const findSellerOrder = (itemId: string) => {
        return order?.sellerOrders.find(so =>
            (typeof so.productId === 'string' ? so.productId : so.productId._id) === itemId
        );
    };

    if (!order) return null;

    const shippingAddress = order.sellerOrders?.[0]?.shippingAddress;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PLACED': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
            case 'CONFIRMED': return 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100';
            case 'PARTIALLY_CONFIRMED': return 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100';
            case 'PARTIALLY_SHIPPED': return 'bg-orange-100 text-orange-800 hover:bg-orange-100';
            case 'SHIPPED': return 'bg-purple-100 text-purple-800 hover:bg-purple-100';
            case 'DELIVERED': return 'bg-green-100 text-green-800 hover:bg-green-100';
            case 'RETURNED': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
            case 'CANCELLED': return 'bg-red-100 text-red-800 hover:bg-red-100';
            default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
        }
    };

    const handleBulkUpdate = (newStatus: string) => {
        dispatch(updateOrderStatus({
            orderId: order._id,
            body: { status: newStatus }
        }));
    };

    const handleItemUpdate = (productId: string, newStatus: string) => {
        dispatch(updateOrderStatus({
            orderId: order._id,
            body: {
                productId,
                status: newStatus
            }
        }));
    };

    // Status Flow Definition
    const STATUS_FLOW = [
        { status: 'PLACED', label: 'Placed' },
        { status: 'CONFIRMED', label: 'Confirmed' },
        { status: 'SHIPPED', label: 'Shipped' },
        { status: 'DELIVERED', label: 'Delivered' }
    ];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-none sm:w-[700px] md:w-[900px] lg:w-[1100px] max-w-[95vw] flex flex-col p-0 overflow-y-auto">
                <SheetHeader className="p-6 pb-2">
                    <div className="flex items-center justify-between">
                        <SheetTitle>Order Details</SheetTitle>
                        <div className="flex items-center gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="default" size="sm" className="h-8 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all">
                                        Update Status <MoreVertical className="h-3 w-3" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>Change Order Status</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleBulkUpdate('SHIPPED')} className="text-blue-600 focus:text-blue-700 focus:bg-blue-50 cursor-pointer py-2">
                                        <Truck className="h-4 w-4 mr-2" /> Mark as Shipped
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleBulkUpdate('DELIVERED')} className="text-green-600 focus:text-green-700 focus:bg-green-50 cursor-pointer py-2">
                                        <CheckCircle className="h-4 w-4 mr-2" /> Mark as Delivered
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleBulkUpdate('CANCELLED')} className="text-red-600 focus:text-red-700 focus:bg-red-50 cursor-pointer py-2">
                                        <XCircle className="h-4 w-4 mr-2" /> Cancel Order
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Badge variant="outline" className={`px-3 py-1 ${getStatusColor(order.overallStatus)}`}>
                                {order.overallStatus}
                            </Badge>
                        </div>
                    </div>
                    <SheetDescription>
                        ID: <span className="font-mono text-xs">{order._id}</span>
                    </SheetDescription>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <span className="font-medium text-foreground">Date:</span> {new Date(order.createdAt).toLocaleString()}
                    </div>
                </SheetHeader>

                <ScrollArea className="flex-1 px-6">
                    {/* Order Timeline */}
                    <div className="py-8">
                        <div className="relative flex items-center justify-between w-full px-2">
                            {/* Connecting Line Background */}
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full -z-10" />

                            {/* Active Line */}
                            {(() => {
                                const STAGES = ['PLACED', 'PARTIALLY_CONFIRMED', 'PARTIALLY_SHIPPED', 'SHIPPED', 'DELIVERED'];
                                const isCancelled = order.overallStatus === 'CANCELLED';

                                let activeIndex = STAGES.indexOf(order.overallStatus);

                                // Recover progress if cancelled
                                if (isCancelled && order.sellerOrders?.[0]?.statusHistory) {
                                    const historyStatuses = order.sellerOrders[0].statusHistory.map(h => h.status);
                                    // Find the furthest stage reached
                                    for (let i = STAGES.length - 1; i >= 0; i--) {
                                        if (historyStatuses.includes(STAGES[i])) {
                                            activeIndex = i;
                                            break;
                                        }
                                    }
                                    // Fallback if history doesn't match standard stages (e.g. only PLACED)
                                    if (activeIndex === -1) activeIndex = 0;
                                }

                                const percentage = Math.max(0, Math.min(100, (activeIndex / (STAGES.length - 1)) * 100));

                                return (
                                    <>
                                        <div
                                            className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 rounded-full transition-all duration-500 -z-10 ${isCancelled ? 'bg-red-500' : 'bg-green-500'}`}
                                            style={{ width: `${percentage}%` }}
                                        />

                                        {STAGES.map((stage, index) => {
                                            const isCompleted = index <= activeIndex;
                                            const isCurrent = index === activeIndex;

                                            return (
                                                <div key={stage} className="flex flex-col items-center gap-2 z-10 min-w-[60px]">
                                                    <div
                                                        className={`
                                                            w-3 h-3 rounded-full flex items-center justify-center transition-all duration-300 ring-4 ring-background
                                                            ${isCancelled && isCurrent
                                                                ? 'bg-red-500'
                                                                : isCompleted
                                                                    ? 'bg-green-500'
                                                                    : 'bg-gray-200'
                                                            }
                                                        `}
                                                    >
                                                    </div>
                                                    <div className="absolute top-6 flex flex-col items-center text-center w-24">
                                                        <span className={`text-[10px] font-medium leading-tight px-1 py-0.5 rounded ${isCurrent ? 'bg-muted/50 text-foreground' : 'text-muted-foreground'}`}>
                                                            {stage.replace(/_/g, ' ')}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </>
                                );
                            })()}
                        </div>
                        {order.overallStatus === 'CANCELLED' && (
                            <div className="mt-8 p-2 bg-red-50 text-red-600 text-xs text-center rounded border border-red-100">
                                This order has been cancelled.
                            </div>
                        )}
                        {/* Spacer for the absolute positioned labels */}
                        <div className="h-4" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 mt-2">
                        {/* Left Column: Products & Sellers */}
                        <div className="space-y-6">
                            {/* Items Section */}
                            <div>
                                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                                    <Package className="h-4 w-4" /> Order Items ({order.items.length})
                                </h3>
                                <div className="space-y-3">
                                    {order.items.map((item: OrderItem) => (
                                        <div key={item._id} className="flex gap-3 items-start border p-3 rounded-lg bg-muted/20 relative group hover:border-primary/20 hover:bg-muted/30 transition-all">
                                            <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-background shadow-none">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuLabel>Item Status</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => handleItemUpdate(item.productId?._id, 'CONFIRMED')} className="text-indigo-600 focus:text-indigo-700 focus:bg-indigo-50">
                                                            <CheckCircle className="h-3.5 w-3.5 mr-2" /> Confirm
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleItemUpdate(item.productId?._id, 'SHIPPED')} className="text-blue-600 focus:text-blue-700 focus:bg-blue-50">
                                                            <Truck className="h-3.5 w-3.5 mr-2" /> Shipped
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleItemUpdate(item.productId?._id, 'RETURNED')} className="text-amber-600 focus:text-amber-700 focus:bg-amber-50">
                                                            <Clock className="h-3.5 w-3.5 mr-2" /> Returned
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleItemUpdate(item.productId?._id, 'CANCELLED')} className="text-red-600 focus:text-red-700 focus:bg-red-50">
                                                            <XCircle className="h-3.5 w-3.5 mr-2" /> Cancel Item
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                            <div className="h-12 w-12 rounded overflow-hidden border bg-background shrink-0">
                                                <img
                                                    src={item.productId?.images?.[0] || 'https://placehold.co/48'}
                                                    alt={item.titleSnapshot}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between pr-6">
                                                    <p className="font-medium text-sm line-clamp-1">{item.titleSnapshot}</p>
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-1 mb-1">
                                                    Qty: {item.quantity} × ₹{item.price}
                                                </p>
                                                {(() => {
                                                    const itemId = item.productId?._id;

                                                    const sellerOrder = itemId ? findSellerOrder(itemId) : undefined;
                                                    return sellerOrder?.status && (
                                                        <Badge variant="outline" className={`text-[10px] h-5 px-1.5 ${getStatusColor(sellerOrder?.status || '')}`}>
                                                            {sellerOrder?.status}
                                                        </Badge>
                                                    );
                                                })()}
                                            </div>

                                            {/* Mini Timeline for Item */}
                                            {(() => {
                                                const itemId = item.productId?._id;
                                                const sellerOrder = itemId ? findSellerOrder(itemId) : undefined;

                                                if (!sellerOrder) return null;

                                                if (!sellerOrder) return null;

                                                const currentStatus = sellerOrder.status;

                                                // Function to check if a step is completed
                                                const isStepCompleted = (stepStatus: string) => {
                                                    // Simple check: if status is present in history
                                                    // OR if current status implies it (e.g. DELIVERED implies SHIPPED)
                                                    // For now, let's rely on history presence + logic

                                                    // Special handling for cancelled/returned
                                                    if (currentStatus === 'CANCELLED' || currentStatus === 'RETURNED') return false;

                                                    const stepIndex = STATUS_FLOW.findIndex(s => s.status === stepStatus);
                                                    const currentIndex = STATUS_FLOW.findIndex(s => s.status === currentStatus);
                                                    return stepIndex <= currentIndex;
                                                };

                                                return (
                                                    <div className="mt-3 pt-3 border-t">
                                                        <div className="flex items-center justify-between relative">
                                                            {/* Line */}
                                                            <div className="absolute left-0 top-1.5 w-full h-0.5 bg-gray-100 -z-10" />

                                                            {STATUS_FLOW.map((step) => {
                                                                const completed = isStepCompleted(step.status);
                                                                const active = step.status === currentStatus;

                                                                return (
                                                                    <div key={step.status} className="flex flex-col items-center">
                                                                        <div className={`w-3 h-3 rounded-full flex items-center justify-center border-2 ${completed ? 'bg-green-500 border-green-500' :
                                                                            active ? 'bg-blue-500 border-blue-500' : 'bg-white border-gray-300'
                                                                            }`}>
                                                                            {completed && <div className="w-1 h-1 bg-white rounded-full" />}
                                                                        </div>
                                                                        <span className={`text-[9px] mt-1 ${completed || active ? 'text-gray-900 font-medium' : 'text-gray-400'
                                                                            }`}>
                                                                            {step.label}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>

                                                        {/* Show specific Cancellation/Return message if applicable */}
                                                        {(currentStatus === 'CANCELLED' || currentStatus === 'RETURNED') && (
                                                            <div className={`mt-2 text-[10px] px-2 py-1 rounded ${currentStatus === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}`}>
                                                                Item is {currentStatus.toLowerCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })()}

                                            <div className="font-medium text-sm pt-1">
                                                ₹{item.price * item.quantity}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Seller Breakdown */}
                            {order.sellerOrders?.length > 0 && (
                                <>
                                    <Separator />
                                    <div>
                                        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                                            <Building2 className="h-4 w-4" /> Seller Orders ({order.sellerOrders.length})
                                        </h3>
                                        <div className="space-y-3">
                                            {order.sellerOrders.map((so) => (
                                                <div key={so._id} className="p-3 border rounded-lg bg-muted/10 text-sm">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="font-medium">{so.sellerId.storeName}</div>
                                                        <Badge variant="outline" className="text-[10px] h-5">{so.status}</Badge>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                                                        <div>Amount: ₹{so.sellerAmount}</div>
                                                        <div>Commission: ₹{so.platformCommission}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Right Column: Summary & Meta */}
                        <div className="space-y-6">
                            {/* Order Summary */}
                            <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>₹{order.totalAmount}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Shipping</span>
                                    <span>₹{order.shippingFee}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Tax</span>
                                    <span>₹{order.taxAmount.toFixed(2)}</span>
                                </div>
                                <Separator className="my-2" />
                                <div className="flex justify-between font-medium">
                                    <span>Total</span>
                                    <span className="text-lg">₹{order.finalAmount}</span>
                                </div>
                            </div>

                            {/* Customer & Shipping Details */}
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                                        <MapPin className="h-4 w-4" /> Shipping Address
                                    </h3>
                                    <div className="text-sm text-muted-foreground border p-3 rounded-lg bg-muted/20 space-y-1">
                                        {shippingAddress ? (
                                            <>
                                                <p className="font-medium text-foreground">{shippingAddress.fullName}</p>
                                                <p>{shippingAddress.addressLine1}</p>
                                                {shippingAddress.addressLine2 && <p>{shippingAddress.addressLine2}</p>}
                                                <p>{shippingAddress.city}, {shippingAddress.state} - {shippingAddress.pincode}</p>
                                                <p className="pt-1 text-xs">Ph: {shippingAddress.phone}</p>
                                            </>
                                        ) : (
                                            <p className="italic text-xs">Address details not available</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Payment Details */}
                            <div>
                                <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                                    <CreditCard className="h-4 w-4" /> Payment Info
                                </h3>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="flex flex-col p-3 border rounded-lg bg-muted/20">
                                        <span className="text-gray-500 text-xs">Method</span>
                                        <span className="font-medium">{order.paymentMethod}</span>
                                    </div>
                                    <div className="flex flex-col p-3 border rounded-lg bg-muted/20">
                                        <span className="text-gray-500 text-xs">Status</span>
                                        <span className={`font-medium ${order.paymentStatus === 'COMPLETED' ? 'text-green-600' : 'text-amber-600'}`}>
                                            {order.paymentStatus}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
