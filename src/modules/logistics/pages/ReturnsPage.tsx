import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchReturns, type ReturnRequest } from '@/modules/orders/store/returnSlice';
import { type Product } from '@/modules/orders/store/orderSlice';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from '@/components/ui/input';
import { Search, RotateCcw } from 'lucide-react';
import { ReturnDetailsSheet } from '../components/ReturnDetailsSheet';

export default function ReturnsPage() {
    const dispatch = useAppDispatch();
    const { returns, loading } = useAppSelector(state => (state as any).returns); // Casting because RootState might not update immediately in IDE
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedReturn, setSelectedReturn] = useState<ReturnRequest | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    useEffect(() => {
        dispatch(fetchReturns());
    }, [dispatch]);

    const filteredReturns = returns.filter((item: ReturnRequest) =>
        item._id.includes(searchTerm) ||
        item.sellerOrderId?._id?.includes(searchTerm) ||
        item.userId.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleOpenSheet = (returnReq: ReturnRequest) => {
        setSelectedReturn(returnReq);
        setIsSheetOpen(true);
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'bg-green-100 text-green-800 border-green-200';
            case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200';
            case 'REFUNDED': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'REQUESTED': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Returns</h1>
                    <p className="text-muted-foreground">Manage customer return requests and refunds.</p>
                </div>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search returns..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <RotateCcw className="h-5 w-5 text-primary" />
                        All Returns
                    </CardTitle>
                    <CardDescription>
                        List of all return requests from customers.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">Loading returns...</div>
                    ) : returns.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No return requests found.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Return ID</TableHead>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Order Ref</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredReturns.map((item: ReturnRequest) => (
                                    <TableRow
                                        key={item._id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleOpenSheet(item)}
                                    >
                                        <TableCell className="font-mono text-xs">
                                            {item._id.slice(-6).toUpperCase()}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded border bg-muted/20 overflow-hidden shrink-0">
                                                    {typeof item.sellerOrderId?.productId === 'object' && (item.sellerOrderId.productId as Product)?.images?.[0] ? (
                                                        <img src={(item.sellerOrderId.productId as Product).images[0]} alt="" className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center bg-gray-100 text-[10px]">Img</div>
                                                    )}
                                                </div>
                                                <div className="flex flex-col max-w-[150px]">
                                                    <span className="font-medium text-sm truncate">
                                                        {item.sellerOrderId?.titleSnapshot || (typeof item.sellerOrderId?.productId === 'object' ? (item.sellerOrderId.productId as Product).title : 'Product')}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">Qty: {item.sellerOrderId?.quantity}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium">{item.userId.name}</span>
                                                <span className="text-xs text-muted-foreground">{item.userId.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs text-muted-foreground">
                                            {typeof item.sellerOrderId?.parentOrderId === 'string'
                                                ? item.sellerOrderId.parentOrderId.slice(-6)
                                                : item.sellerOrderId?.parentOrderId?._id.slice(-6) || 'N/A'
                                            }
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col max-w-[180px]">
                                                <span className="text-sm truncate" title={item.reason}>{item.reason}</span>
                                                <span className="text-xs text-muted-foreground truncate" title={item.description}>{item.description}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            ₹{item.refundAmount}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={`${getStatusStyle(item.status)} border-0`}>
                                                {item.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right text-xs text-muted-foreground">
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <ReturnDetailsSheet
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
                returnRequest={selectedReturn}
            />
        </div>
    );
}
