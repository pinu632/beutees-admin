import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { formatCurrency } from "@/lib/utils";
import { useQuery } from '@apollo/client/react';
import { GET_PAYMENT_DETAILS } from '../graphql/queries';
import { Loader2 } from "lucide-react";

interface PaymentDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    paymentId: string | null;
}

export default function PaymentDetailsSheet({ open, onOpenChange, paymentId }: PaymentDetailsSheetProps) {
    const { data, loading, error } = useQuery(GET_PAYMENT_DETAILS, {
        variables: { id: paymentId },
        skip: !paymentId,
    });

    //@ts-ignore
    const payment = data?.payment;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'PENDING_COLLECTION': return 'bg-yellow-100 text-yellow-800';
            case 'FAILED': return 'bg-red-100 text-red-800';
            case 'REFUNDED': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange} >
            <SheetContent className="w-[400px] sm:w-[540px] md:w-[640px] lg:w-[740px] lg:min-w-[900px] flex flex-col p-0 overflow-y-scroll">
                <SheetHeader className="p-6 pb-2">
                    <SheetTitle>Payment Details</SheetTitle>
                    {paymentId && (
                        <SheetDescription className="mt-1">
                            ID: {paymentId}
                        </SheetDescription>
                    )}
                </SheetHeader>

                <ScrollArea className="flex-1 p-6 pt-2">
                    {loading ? (
                        <div className="flex justify-center items-center h-48">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : error ? (
                        <div className="text-center text-red-500 p-4">
                            Error loading payment details: {error.message}
                        </div>
                    ) : payment ? (
                        <>
                            <div className="flex justify-between items-center mb-6">
                                <Badge variant="outline" className={getStatusColor(payment.status)}>
                                    {payment.status}
                                </Badge>
                                <span className="text-sm text-gray-500">
                                    Created: {format(new Date(payment.createdAt), 'PP p')}
                                </span>
                            </div>

                            {/* Amount Info */}
                            <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 dark:bg-neutral-800 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Total Amount</p>
                                    <p className="text-xl font-bold">{formatCurrency(payment.amount / 100)}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Gateway</p>
                                    <p className="text-lg font-medium">{payment.gateway}</p>
                                </div>
                                {payment.transactionId && (
                                    <div>
                                        <p className="text-sm text-gray-500">Transaction ID</p>
                                        <p className="text-sm font-mono">{payment.transactionId}</p>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-6">
                                {/* Order & User Info */}
                                <div>
                                    <h4 className="text-sm font-medium mb-3">Order & Customer</h4>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-500">Order ID</p>
                                            <p className="font-medium">{payment.order?._id || payment.orderId}</p>
                                            {payment.order && (
                                                <div className="mt-1">
                                                    <p className="text-xs text-gray-500">Total: {formatCurrency(payment.order.totalAmount)}</p>
                                                    <p className="text-xs text-gray-500">Payment: {payment.order.paymentStatus}</p>
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-gray-500">Customer</p>
                                            <p className="font-medium">{payment.user?.name}</p>
                                            <p className="text-xs text-gray-500">{payment.user?.email}</p>
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                {/* Transactions */}
                                <div>
                                    <h4 className="text-sm font-medium mb-3">Transactions</h4>
                                    {payment.transactions && payment.transactions.length > 0 ? (
                                        <div className="space-y-3">
                                            {payment.transactions.map((txn: any, index: number) => (
                                                <div key={index} className="border rounded-lg p-3 space-y-3">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                {txn.transactionId}
                                                            </p>
                                                            {txn.collectedAt && (
                                                                <p className="text-xs text-gray-500">
                                                                    {format(new Date(txn.collectedAt), 'PP p')}
                                                                </p>
                                                            )}
                                                            <p className="text-xs text-gray-500 capitalize">{txn.method?.replace('_', ' ').toLowerCase()}</p>
                                                        </div>
                                                        <Badge variant="outline">{txn.status}</Badge>
                                                    </div>

                                                    <div className="flex justify-between items-center text-sm">
                                                        <span className="text-gray-500">Amount</span>
                                                        <span className="font-medium">{formatCurrency(txn.amount / 100)}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-400 italic">No transactions found.</p>
                                    )}
                                </div>

                                <Separator />

                                {/* Order Items (from Order) */}
                                {payment.order?.orderItems && (
                                    <div>
                                        <h4 className="text-sm font-medium mb-3">Order Items</h4>
                                        <div className="space-y-3">
                                            {payment.order.orderItems.map((item: any) => (
                                                <div key={item._id} className="flex gap-3 border p-2 rounded-lg">
                                                    {item.product?.images?.[0] && (
                                                        <img
                                                            src={item.product.images[0]}
                                                            alt={item.product.title}
                                                            className="w-12 h-12 rounded object-cover"
                                                        />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium truncate">{item.product?.title}</p>
                                                        <p className="text-xs text-gray-500">{item.product?.brandId?.name}</p>
                                                        <div className="flex justify-between mt-1">
                                                            <span className="text-xs text-gray-500">Qty: {item.quantity}</span>
                                                            <span className="text-xs font-medium">{formatCurrency(item.price)}</span>
                                                        </div>
                                                        <Badge variant="secondary" className="text-[10px] mt-1">{item.status}</Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </>
                    ) : (
                        <div className="text-center text-gray-500 p-4">
                            No payment details found.
                        </div>
                    )}
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}

