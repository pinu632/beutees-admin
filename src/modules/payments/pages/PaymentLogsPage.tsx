import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_ALL_PAYMENT_LOGS } from '../graphql/queries';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';
import PaymentDetailsSheet from '../components/PaymentDetailsSheet';

export interface PaymentLog {
    _id: string;
    orderId: string;
    amount: number;
    currency: string;
    status: string;
    gateway: string;
    transactionId: string | null;
    createdAt: string;
    user: {
        name: string;
        email: string;
    };
}

export default function PaymentLogsPage() {
    const { data, loading, error, refetch } = useQuery(GET_ALL_PAYMENT_LOGS);
    const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const handleViewPayment = (id: string) => {
        setSelectedPaymentId(id);
        setIsSheetOpen(true);
    };

    const handleSheetOpenChange = (open: boolean) => {
        setIsSheetOpen(open);
        if (!open) {
            setSelectedPaymentId(null);
        }
    };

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

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 text-center text-red-500">
                Error: {error.message}
            </div>
        );
    }

    //@ts-ignore
    const logs: PaymentLog[] = data?.allPaymentLogs?.data || [];

    return (
        <div className="space-y-6 p-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Payment Logs</h1>
                <Button variant="outline" onClick={() => refetch()}>Refresh</Button>
            </div>

            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Payment ID</TableHead>
                            <TableHead>Order ID</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Gateway</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logs.map((payment) => (
                            <TableRow key={payment._id}>
                                <TableCell className="font-medium text-xs font-mono">{payment._id}</TableCell>
                                <TableCell className="text-xs font-mono">{payment.orderId}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="text-sm">{payment.user?.name || 'N/A'}</span>
                                        <span className="text-xs text-gray-500">{payment.user?.email || 'N/A'}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{formatCurrency(payment.amount / 100)}</TableCell>
                                <TableCell>{payment.gateway}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={getStatusColor(payment.status)}>
                                        {payment.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{format(new Date(payment.createdAt), 'MMM dd, yyyy')}</TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleViewPayment(payment._id)}
                                    >
                                        View
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {logs.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center">
                                    No payment logs found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <PaymentDetailsSheet
                open={isSheetOpen}
                onOpenChange={handleSheetOpenChange}
                paymentId={selectedPaymentId}
            />
        </div>
    );
}


