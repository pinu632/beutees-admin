import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchOrders, type Order } from '../store/orderSlice';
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
import { OrderDetailsSheet } from '../components/OrderDetailsSheet';
import { RefreshCw, Search, Filter } from 'lucide-react';

export default function OrderListPage() {
    const dispatch = useAppDispatch();
    const { orders, loading, error } = useAppSelector((state) => state.orders);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        dispatch(fetchOrders());
    }, [dispatch]);

    const handleRefresh = () => {
        dispatch(fetchOrders());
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

    const filteredOrders = orders.filter(order =>
        order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.overallStatus.toLowerCase().includes(searchTerm.toLowerCase())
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
                        placeholder="Search by Order ID..."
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
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading && orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                                    Loading orders...
                                </TableCell>
                            </TableRow>
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-red-500">
                                    {error}
                                </TableCell>
                            </TableRow>
                        ) : filteredOrders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredOrders.map((order) => (
                                <TableRow
                                    key={order._id}
                                    className="cursor-pointer hover:bg-muted/40 transition-colors group"
                                    onClick={() => setSelectedOrder(order)}
                                >
                                    <TableCell className="font-mono text-xs font-medium">
                                        {order._id.slice(-6).toUpperCase()}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-xs">
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium text-sm">Guest/User</div>
                                        <div className="text-xs text-muted-foreground">
                                            {order.items.length} item(s) • {order.paymentMethod}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={getStatusColor(order.overallStatus)}>
                                            {order.overallStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-xs font-medium">{order.paymentStatus}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                        ₹{order.finalAmount}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <OrderDetailsSheet
                open={!!selectedOrder}
                onOpenChange={(open) => !open && setSelectedOrder(null)}
                order={selectedOrder}
            />
        </div>
    );
}
