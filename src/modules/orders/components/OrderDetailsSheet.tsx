import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { updateOrderItemStatus, updateOrderStatus } from '../store/orderSlice';
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Package, MapPin, CreditCard, Building2, MoreVertical, CheckCircle, Truck, XCircle, Clock, Loader2 } from 'lucide-react';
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
import { useQuery } from "@apollo/client/react";
import { GET_ORDER_DETAILS } from "../graphql/queries";
import { useState } from "react";
import { toast } from "sonner";

interface OrderDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    orderId: string | null;
}

export function OrderDetailsSheet({ open, onOpenChange, orderId }: OrderDetailsSheetProps) {
    const dispatch = useAppDispatch();
    const [updating, setUpdating] = useState(false);

    const { data, loading, refetch } = useQuery(GET_ORDER_DETAILS, {
        variables: { id: orderId },
        skip: !orderId,
    });

    //@ts-ignore
    const order = data?.order;

    if (!order && !loading) return null;

    const shippingAddress = order?.shippingAddress;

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

    const handleBulkUpdate = async (newStatus: string) => {
        if (!orderId) return;
        setUpdating(true);
        try {
            const resultAction = await dispatch(updateOrderStatus({
                orderId: orderId,
                body: { status: newStatus }
            }));

            if (updateOrderStatus.fulfilled.match(resultAction)) {
                toast.success(`Order status updated to ${newStatus}`);
                await refetch();
            } else {
                toast.error(resultAction.error.message || 'Failed to update order status');
            }
        } catch (err) {
            toast.error('An unexpected error occurred');
        } finally {
            setUpdating(false);
        }
    };

    const handleItemUpdate = async (orderItemId: string, newStatus: string) => {
        if (!orderId) return;
        setUpdating(true);
        try {
            const resultAction = await dispatch(updateOrderItemStatus({
                orderItemId: orderItemId,
                body: {
                    status: newStatus
                }
            }));

            if (updateOrderItemStatus.fulfilled.match(resultAction)) {
                toast.success(`Item status updated to ${newStatus}`);
                await refetch();
            } else {
                toast.error(resultAction.error.message || 'Failed to update item status');
            }
        } catch (err) {
            toast.error('An unexpected error occurred');
        } finally {
            setUpdating(false);
        }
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
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : order ? (
                    <>
                        <SheetHeader className="p-6 pb-2">
                            <div className="flex items-center justify-between">
                                <SheetTitle>Order Details</SheetTitle>
                                <div className="flex items-center gap-2">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="default"
                                                size="sm"
                                                disabled={updating}
                                                className="h-8 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
                                            >
                                                {updating ? <Loader2 className="h-3 w-3 animate-spin" /> : <MoreVertical className="h-3 w-3" />}
                                                Update Status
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
                                    <Badge variant="outline" className={`px-3 py-1 ${getStatusColor(order.status || 'PENDING')}`}>
                                        {order.status || 'PENDING'}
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
                                        const isCancelled = order.status === 'CANCELLED';
                                        let activeIndex = STATUS_FLOW.findIndex(s => s.status === order.status);

                                        // If status not found (e.g. PROCESSING needed mapping), default to PLACED
                                        if (activeIndex === -1) {
                                            if (order.status === 'PROCESSING') activeIndex = 0; // or 1
                                            else activeIndex = 0;
                                        }

                                        const percentage = Math.max(0, Math.min(100, (activeIndex / (STATUS_FLOW.length - 1)) * 100));

                                        return (
                                            <>
                                                <div
                                                    className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 rounded-full transition-all duration-500 -z-10 ${isCancelled ? 'bg-red-500' : 'bg-green-500'}`}
                                                    style={{ width: `${percentage}%` }}
                                                />

                                                {STATUS_FLOW.map((stage, index) => {
                                                    const isCompleted = index <= activeIndex;
                                                    const isCurrent = index === activeIndex;

                                                    return (
                                                        <div key={stage.status} className="flex flex-col items-center gap-2 z-10 min-w-[60px]">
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
                                                                    {stage.label}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </>
                                        );
                                    })()}
                                </div>
                                {order.status === 'CANCELLED' && (
                                    <div className="mt-8 p-2 bg-red-50 text-red-600 text-xs text-center rounded border border-red-100">
                                        This order has been cancelled.
                                    </div>
                                )}
                                {/* Spacer */}
                                <div className="h-4" />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 mt-2">
                                {/* Left Column: Products */}
                                <div className="space-y-6">
                                    {/* Items Section */}
                                    <div>
                                        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                                            <Package className="h-4 w-4" /> Order Items ({order.orderItems?.length || 0})
                                        </h3>
                                        <div className="space-y-3">
                                            {order.orderItems?.map((item: any) => (
                                                <div key={item._id} className="group relative flex flex-col sm:flex-row gap-4 border border-border/50 p-4 rounded-xl bg-card hover:bg-accent/5 hover:border-accent/20 transition-all duration-200 shadow-sm">
                                                    {/* Action Menu - Absolute Positioned */}
                                                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    disabled={updating}
                                                                    className="h-8 w-8 hover:bg-background/80 backdrop-blur-sm"
                                                                >
                                                                    {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreVertical className="h-4 w-4" />}
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-48">
                                                                <DropdownMenuLabel>Item Status</DropdownMenuLabel>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem onClick={() => handleItemUpdate(item.productId, 'CONFIRMED')} className="text-indigo-600 focus:text-indigo-700 focus:bg-indigo-50">
                                                                    <CheckCircle className="h-3.5 w-3.5 mr-2" /> Confirm
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleItemUpdate(item.productId, 'SHIPPED')} className="text-blue-600 focus:text-blue-700 focus:bg-blue-50">
                                                                    <Truck className="h-3.5 w-3.5 mr-2" /> Shipped
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleItemUpdate(item.productId, 'RETURNED')} className="text-amber-600 focus:text-amber-700 focus:bg-amber-50">
                                                                    <Clock className="h-3.5 w-3.5 mr-2" /> Returned
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleItemUpdate(item.productId, 'CANCELLED')} className="text-red-600 focus:text-red-700 focus:bg-red-50">
                                                                    <XCircle className="h-3.5 w-3.5 mr-2" /> Cancel Item
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>

                                                    {/* Product Image */}
                                                    <div className="h-24 w-24 rounded-lg overflow-hidden border bg-muted/30 shrink-0 self-start">
                                                        <img
                                                            src={item.product?.images?.[0] || 'https://placehold.co/96'}
                                                            alt={item.titleSnapshot}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>

                                                    {/* Product Details */}
                                                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                                        <div className="space-y-1 pr-8">
                                                            <div className="flex justify-between items-start gap-4">
                                                                <h4 className="font-semibold text-base leading-tight text-foreground/90 line-clamp-2">
                                                                    {item.titleSnapshot}
                                                                </h4>
                                                            </div>
                                                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                                                                <span className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs font-medium ring-1 ring-inset ring-gray-500/10">
                                                                    Qty: {item.quantity}
                                                                </span>
                                                                <span>×</span>
                                                                <span className="font-medium text-foreground">₹{item.product?.discountPrice}</span>
                                                            </p>
                                                        </div>

                                                        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                                                            <div className="flex items-center gap-3">
                                                                <Badge variant="secondary" className={`text-xs px-2.5 py-0.5 font-medium border ${getStatusColor(item.status)} bg-opacity-10 border-opacity-20`}>
                                                                    {item.status}
                                                                </Badge>

                                                                {/* Seller Info */}
                                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground border-l pl-3 h-4">
                                                                    <Building2 className="h-3 w-3" />
                                                                    <span className="font-medium text-foreground/80">
                                                                        {item.product?.seller?.storeName || 'Augmentik'}
                                                                    </span>
                                                                    {item.product?.seller?.address?.city && (
                                                                        <span className="hidden sm:inline text-muted-foreground/60">
                                                                            • {item.product.seller.address.city}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="text-right">
                                                                <p className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">Line Total</p>
                                                                <p className="text-lg font-bold text-foreground">
                                                                    ₹{(item.product?.discountPrice * item.quantity).toLocaleString()}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {item.status === 'PLACED' && (
                                                            <div className="mt-3 flex gap-2 pt-3 border-t border-border/50 justify-end">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={updating}
                                                                    className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full px-3"
                                                                    onClick={() => handleItemUpdate(item._id, 'CANCELLED')}
                                                                >
                                                                    Cancel
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    disabled={updating}
                                                                    className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white shadow-sm rounded-full px-4"
                                                                    onClick={() => handleItemUpdate(item._id, 'CONFIRMED')}
                                                                >
                                                                    {updating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                                                                    Confirm
                                                                </Button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Summary & Meta */}
                                <div className="space-y-6">
                                    {/* Order Summary */}
                                    <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                                        <h3 className="font-semibold text-sm mb-2 text-foreground/90">Price Breakdown</h3>
                                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                            {order.orderItems?.map((item: any) => (
                                                <div key={item._id} className="flex justify-between text-xs group">
                                                    <span className="text-muted-foreground w-3/4 truncate pr-2 group-hover:text-foreground transition-colors" title={item.titleSnapshot}>
                                                        <span className="font-mono mr-1.5 text-foreground/70">{item.quantity}x</span>
                                                        {item.titleSnapshot}
                                                    </span>
                                                    <span className="font-medium whitespace-nowrap">
                                                        ₹{(item.product?.discountPrice * item.quantity).toLocaleString()}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        <Separator className="my-2 bg-border/50" />
                                        <div className="flex justify-between items-center pt-1">
                                            <span className="font-medium text-sm">Total Amount</span>
                                            <span className="text-lg font-bold">₹{order.totalAmount}</span>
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
                                        {/* User Details */}
                                        <div>
                                            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                                                <Building2 className="h-4 w-4" /> Customer
                                            </h3>
                                            <div className="text-sm text-muted-foreground border p-3 rounded-lg bg-muted/20 space-y-1">
                                                <p className="font-medium text-foreground">{order.user?.name}</p>
                                                <p>{order.user?.email}</p>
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
                                                <span className="font-medium">{order.payment?.gateway || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col p-3 border rounded-lg bg-muted/20">
                                                <span className="text-gray-500 text-xs">Status</span>
                                                <span className={`font-medium ${order.paymentStatus === 'COMPLETED' ? 'text-green-600' : 'text-amber-600'}`}>
                                                    {order.paymentStatus}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Shipment Details if available */}
                                    {order.shipment && (
                                        <div>
                                            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                                                <Truck className="h-4 w-4" /> Shipment Info
                                            </h3>
                                            <div className="text-sm text-muted-foreground border p-3 rounded-lg bg-muted/20 space-y-1">
                                                <p><span className="font-medium">Carrier:</span> {order.shipment.carrier}</p>
                                                <p><span className="font-medium">Tracking:</span> {order.shipment.trackingNumber}</p>
                                                <p><span className="font-medium">Status:</span> {order.shipment.status}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </ScrollArea>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        Order not found
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
