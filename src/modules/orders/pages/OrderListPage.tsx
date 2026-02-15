import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_ALL_ORDERS } from '../graphql/queries';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Search, Filter } from 'lucide-react';

import { OrderDetailsSheet } from '../components/OrderDetailsSheet';

export default function OrderListPage() {
    const { data, loading, error, refetch } = useQuery(GET_ALL_ORDERS);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

    //@ts-ignore
    const orders = data?.allOrders || [];

    const handleRefresh = () => {
        refetch();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PLACED': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
            case 'PROCESSING': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
            case 'SHIPPED': return 'bg-purple-100 text-purple-800 hover:bg-purple-100';
            case 'DELIVERED': return 'bg-green-100 text-green-800 hover:bg-green-100';
            case 'CANCELLED': return 'bg-red-100 text-red-800 hover:bg-red-100';
            default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
        }
    };

    const filteredOrders = orders.filter((order: any) =>
        order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 space-y-6 bg-muted/30 min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Orders</h1>
                    <p className="text-muted-foreground text-sm">
                        Manage and track customer orders.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleRefresh} disabled={loading}>
                        <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by Order ID or Name..."
                        className="pl-8 bg-background"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {/* Placeholder for future detailed filters */}
                <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                </Button>
            </div>

            {/* Content */}
            <div className="bg-background border rounded-xl shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="w-[100px]">Order ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            {/* <TableHead className="text-right">Action</TableHead> */}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    Loading orders...
                                </TableCell>
                            </TableRow>
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-red-500">
                                    Error loading orders.
                                </TableCell>
                            </TableRow>
                        ) : filteredOrders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredOrders.map((order: any) => {
                                // Derive a main status from items or fallback to payment status for now
                                const mainStatus = order.orderItems?.[0]?.status || 'PENDING';
                                return (
                                    <TableRow
                                        key={order._id}
                                        className="transition-colors group cursor-pointer hover:bg-muted/50"
                                        onClick={() => setSelectedOrderId(order._id)}
                                    >
                                        <TableCell className="font-mono text-xs font-medium">
                                            {order._id.slice(-6).toUpperCase()}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-xs">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-sm">{order.user?.name || 'Guest'}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {order.orderItems?.length || 0} item(s) • {order.user?.email}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={getStatusColor(mainStatus)}>
                                                {mainStatus}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-xs font-medium">{order.paymentStatus}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            ₹{order.totalAmount}
                                        </TableCell>
                                        {/* <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                View
                                            </Button>
                                        </TableCell> */}
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            <OrderDetailsSheet
                open={!!selectedOrderId}
                onOpenChange={(open) => !open && setSelectedOrderId(null)}
                orderId={selectedOrderId}
            />
        </div>
    );
}
