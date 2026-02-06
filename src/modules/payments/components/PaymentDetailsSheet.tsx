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

export interface PaymentLog {
    _id: string;
    orderId: {
        _id: string;
        totalAmount: number;
        finalAmount: number;
    };
    userId: {
        _id: string;
        email: string;
        phone: string;
    };
    gateway: string;
    amount: number;
    currency: string;
    collectedAmount: number;
    pendingAmount: number;
    isFullyPaid: boolean;
    transactions: {
        transactionId: string;
        sellerOrderId?: {
            _id: string;
            sellerId: {
                _id: string;
                storeName?: string;
                ownerName?: string;
                email?: string;
            };
            productId: {
                _id: string;
                title: string;
                images: string[];
            };
            status: string;
        };
        amount: number;
        collectionSource: string;
        status: string;
        collectedAt: string;
        _id: string;
    }[];
    status: string;
    refunds: any[];
    webhookEvents: any[];
    createdAt: string;
    updatedAt: string;
}

interface PaymentDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    payment: PaymentLog | null;
}

export default function PaymentDetailsSheet({ open, onOpenChange, payment }: PaymentDetailsSheetProps) {
    if (!payment) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'FAILED': return 'bg-red-100 text-red-800';
            case 'REFUNDED': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-[400px] sm:w-[540px] md:w-[640px] lg:w-[740px] lg:min-w-[900px] flex flex-col p-0">
                <SheetHeader className="p-6 pb-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <SheetTitle>Payment Details</SheetTitle>
                            <SheetDescription className="mt-1">
                                ID: {payment._id}
                            </SheetDescription>
                        </div>
                        <Badge variant="outline" className={getStatusColor(payment.status)}>
                            {payment.status}
                        </Badge>
                    </div>
                </SheetHeader>

                <ScrollArea className="flex-1 p-6 pt-2">
                    {/* Amount Info */}
                    <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                        <div>
                            <p className="text-sm text-gray-500">Total Amount</p>
                            <p className="text-xl font-bold">{formatCurrency(payment.amount / 100)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Pending</p>
                            <p className="text-xl font-bold text-orange-600">{formatCurrency(payment.pendingAmount / 100)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Collected</p>
                            <p className="text-xl font-bold text-green-600">{formatCurrency(payment.collectedAmount / 100)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Gateway</p>
                            <p className="text-lg font-medium">{payment.gateway}</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Order & User Info */}
                        <div>
                            <h4 className="text-sm font-medium mb-3">Order & Customer</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500">Order ID</p>
                                    <p className="font-medium">{payment.orderId._id}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Customer</p>
                                    <p className="font-medium">{payment.userId.email}</p>
                                    <p className="text-xs text-gray-400">{payment.userId.phone}</p>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Transactions */}
                        <div>
                            <h4 className="text-sm font-medium mb-3">Transactions</h4>
                            {payment.transactions.length === 0 ? (
                                <p className="text-sm text-gray-400 italic">No transactions found.</p>
                            ) : (
                                <div className="space-y-3">
                                    {payment.transactions.map((txn) => (
                                        <div key={txn._id} className="border rounded-lg p-3 space-y-3">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {txn.transactionId}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {format(new Date(txn.collectedAt), 'PP p')}
                                                    </p>
                                                </div>
                                                <Badge variant="outline">{txn.status}</Badge>
                                            </div>

                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-gray-500">Amount</span>
                                                <span className="font-medium">{formatCurrency(txn.amount / 100)}</span>
                                            </div>

                                            {/* Product Info inside Transaction if available */}
                                            {txn.sellerOrderId && txn.sellerOrderId.productId && (
                                                <div className="bg-gray-50 p-2 rounded flex gap-2 items-center mt-2">
                                                    <img
                                                        src={txn.sellerOrderId.productId.images?.[0]}
                                                        alt={txn.sellerOrderId.productId.title}
                                                        className="w-10 h-10 rounded object-cover"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-medium truncate">{txn.sellerOrderId.productId.title}</p>
                                                        <p className="text-[10px] text-gray-500">{txn.sellerOrderId.sellerId.storeName}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
