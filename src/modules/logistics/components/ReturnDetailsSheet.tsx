import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { updateReturnStatus, type ReturnRequest } from '@/modules/orders/store/returnSlice';
import { type Product } from '@/modules/orders/store/orderSlice';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { User, RotateCcw, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Label } from "@/components/ui/label";

interface ReturnDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    returnRequest: ReturnRequest | null;
}

export function ReturnDetailsSheet({ open, onOpenChange, returnRequest }: ReturnDetailsSheetProps) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<string>('');
    const [remark, setRemark] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!returnRequest) return null;

    const handleUpdateStatus = async () => {
        if (!status) return;

        setIsSubmitting(true);
        try {
            await dispatch(updateReturnStatus({
                id: returnRequest._id,
                status,
                remark: remark || undefined
            })).unwrap();

            toast.success(`Return request ${status.toLowerCase()} successfully`);
            onOpenChange(false);
            setStatus('');
            setRemark('');
        } catch (error: any) {
            toast.error(error.message || "Failed to update return status");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'REQUESTED': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'APPROVED': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200';
            case 'PICKUP_SCHEDULED': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'RETURN_RECEIVED': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'REFUND_INITIATED': return 'bg-cyan-100 text-cyan-800 border-cyan-200';
            case 'REFUNDED': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const RETURN_STATUSES = [
        { value: 'APPROVED', label: 'Approve Return' },
        { value: 'REJECTED', label: 'Reject Return' },
        { value: 'PICKUP_SCHEDULED', label: 'Pickup Scheduled' },
        { value: 'RETURN_RECEIVED', label: 'Return Received' },
        { value: 'REFUND_INITIATED', label: 'Refund Initiated' },
        { value: 'REFUNDED', label: 'Refund Completed' },
    ];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-xl overflow-y-scroll p-0 flex flex-col">
                <SheetHeader className="p-6 pb-2 border-b bg-muted/5">
                    <div className="flex items-center justify-between mb-2">
                        <SheetTitle className="text-xl">Return Request</SheetTitle>
                        <Badge variant="outline" className={`${getStatusStyle(returnRequest.status)} px-3 py-1 font-semibold border-0`}>
                            {returnRequest.status}
                        </Badge>
                    </div>
                    <SheetDescription className="flex flex-col gap-1">
                        <span className="font-mono text-xs text-muted-foreground">ID: {returnRequest._id}</span>
                        <span className="text-xs">
                            Requested on: {new Date(returnRequest.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}
                        </span>
                    </SheetDescription>
                </SheetHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-6">

                        {/* Product Info */}
                        <div className="flex gap-4 p-4 border rounded-lg bg-gray-50/50">
                            <div className="h-20 w-20 rounded-md overflow-hidden bg-white border shrink-0">
                                {typeof returnRequest.sellerOrderId?.productId === 'object' && (returnRequest.sellerOrderId.productId as Product)?.images?.[0] ? (
                                    <img
                                        src={(returnRequest.sellerOrderId.productId as Product).images[0]}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center bg-gray-100 text-xs">No Img</div>
                                )}
                            </div>
                            <div className="flex-1 space-y-1">
                                <h3 className="font-medium text-sm line-clamp-2">
                                    {returnRequest.sellerOrderId?.titleSnapshot || (typeof returnRequest.sellerOrderId?.productId === 'object' ? (returnRequest.sellerOrderId.productId as Product).title : 'Product Item')}
                                </h3>
                                <div className="text-xs text-muted-foreground">
                                    <span className="mr-3">Qty: {returnRequest.sellerOrderId?.quantity}</span>
                                    <span>Price: ₹{returnRequest.sellerOrderId?.price}</span>
                                </div>
                                <div className="text-xs font-semibold text-green-700 pt-1">
                                    Refund Amount: ₹{returnRequest.refundAmount}
                                </div>
                            </div>
                        </div>

                        {/* Reason & Description */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <RotateCcw className="h-4 w-4" /> Reason for Return
                            </h4>
                            <div className="bg-red-50 p-4 rounded-lg border border-red-100 space-y-2">
                                <p className="font-medium text-sm text-red-900">{returnRequest.reason}</p>
                                <p className="text-sm text-gray-700 leading-relaxed">{returnRequest.description}</p>
                            </div>
                        </div>

                        {/* Images */}
                        {returnRequest.images && returnRequest.images.length > 0 && (
                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold flex items-center gap-2">
                                    <ImageIcon className="h-4 w-4" /> Proof Images
                                </h4>
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {returnRequest.images.map((img, idx) => (
                                        <a key={idx} href={img} target="_blank" rel="noopener noreferrer" className="block h-24 w-24 rounded border overflow-hidden shrink-0 hover:opacity-90 transition-opacity">
                                            <img src={img} alt={`Proof ${idx + 1}`} className="h-full w-full object-cover" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}

                        <Separator />

                        {/* Customer Info */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <User className="h-4 w-4" /> Customer Details
                            </h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-xs text-muted-foreground block">Name</span>
                                    <span>{returnRequest.userId.name}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Email</span>
                                    <span className="break-all">{returnRequest.userId.email}</span>
                                </div>
                                <div>
                                    <span className="text-xs text-muted-foreground block">Phone</span>
                                    <span>{returnRequest.userId.phone}</span>
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Update Status Section */}
                        <div className="space-y-4 bg-muted/20 p-4 rounded-lg border">
                            <h4 className="text-sm font-semibold">Update Status</h4>
                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="status">Change Status To</Label>
                                    <Select value={status} onValueChange={setStatus}>
                                        <SelectTrigger id="status">
                                            <SelectValue placeholder="Select new status..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {RETURN_STATUSES.map((s) => (
                                                <SelectItem key={s.value} value={s.value}>
                                                    {s.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {status && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="remark">Remark (Optional)</Label>
                                        <Textarea
                                            id="remark"
                                            placeholder="Add an internal note or reason..."
                                            value={remark}
                                            onChange={(e) => setRemark(e.target.value)}
                                            className="resize-none"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </ScrollArea>

                <SheetFooter className="p-4 border-t bg-gray-50">
                    <div className="flex justify-end gap-3 w-full">
                        <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                        <Button onClick={handleUpdateStatus} disabled={!status || isSubmitting}>
                            {isSubmitting ? 'Updating...' : 'Update Status'}
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
