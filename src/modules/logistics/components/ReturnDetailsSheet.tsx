import { useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import { updateReturnStatus } from "@/modules/orders/store/returnSlice";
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
import { RotateCcw, Truck, Package } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

interface ReturnItem {
    _id: string;
    sellerOrderId: string;
    shipmentId: string;
    reason: string;
    description: string;
    status: string;
    statusColor?: string | null;
    createdAt: string;
    updatedAt: string;
    shipment?: {
        _id: string;
        shipmentStatus: string;
        courierName: string;
        trackingNumber: string;
    } | null;
    products: Array<{
        _id: string;
        title: string;
        images?: string[];
        discountPrice?: number;
    }>;
    events: Array<{
        status: string;
        date: string;
        remark?: string | null;
    }>;
}

interface ReturnDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    returnRequest: ReturnItem | null;
    onStatusUpdated?: () => void | Promise<void>;
}

export function ReturnDetailsSheet({ open, onOpenChange, returnRequest, onStatusUpdated }: ReturnDetailsSheetProps) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<string>("");
    const [remark, setRemark] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!returnRequest) return null;

    const handleUpdateStatus = async () => {
        if (!status) return;

        setIsSubmitting(true);
        try {
            await dispatch(updateReturnStatus({
                id: returnRequest._id,
                status,
                remark: remark || undefined,
            })).unwrap();

            if (onStatusUpdated) {
                await onStatusUpdated();
            }

            toast.success(`Return request ${status.toLowerCase()} successfully`);
            onOpenChange(false);
            setStatus("");
            setRemark("");
        } catch (error: any) {
            toast.error(error.message || "Failed to update return status");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusStyle = (value: string) => {
        switch (value) {
            case "REQUESTED": return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "APPROVED": return "bg-blue-100 text-blue-800 border-blue-200";
            case "REJECTED": return "bg-red-100 text-red-800 border-red-200";
            case "PICKUP_SCHEDULED": return "bg-purple-100 text-purple-800 border-purple-200";
            case "RETURN_RECEIVED": return "bg-orange-100 text-orange-800 border-orange-200";
            case "REFUND_INITIATED": return "bg-cyan-100 text-cyan-800 border-cyan-200";
            case "REFUNDED": return "bg-green-100 text-green-800 border-green-200";
            default: return "bg-gray-100 text-gray-800 border-gray-200";
        }
    };

    const RETURN_STATUSES = [
        { value: "APPROVED", label: "Approve Return" },
        { value: "REJECTED", label: "Reject Return" },
        { value: "PICKUP_SCHEDULED", label: "Pickup Scheduled" },
        { value: "RETURN_RECEIVED", label: "Return Received" },
        { value: "REFUND_INITIATED", label: "Refund Initiated" },
        { value: "REFUNDED", label: "Refund Completed" },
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
                            Requested on: {new Date(returnRequest.createdAt).toLocaleString()}
                        </span>
                    </SheetDescription>
                </SheetHeader>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-6">
                        <div className="space-y-2">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <Package className="h-4 w-4" /> Product
                            </h4>
                            <div className="border rounded-lg p-4 bg-muted/20">
                                <div className="font-medium text-sm">{returnRequest.products?.[0]?.title || "Product"}</div>
                                {returnRequest.products?.[0]?.discountPrice ? (
                                    <div className="text-xs text-muted-foreground">Price: Rs {returnRequest.products[0].discountPrice}</div>
                                ) : null}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <RotateCcw className="h-4 w-4" /> Reason for Return
                            </h4>
                            <div className="bg-red-50 p-4 rounded-lg border border-red-100 space-y-2">
                                <p className="font-medium text-sm text-red-900">{returnRequest.reason}</p>
                                <p className="text-sm text-gray-700 leading-relaxed">{returnRequest.description || "No description provided."}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                                <Truck className="h-4 w-4" /> Shipment
                            </h4>
                            <div className="border rounded-lg p-4 bg-muted/20 text-sm space-y-1">
                                <p><span className="font-medium">Shipment Status:</span> {returnRequest.shipment?.shipmentStatus || "N/A"}</p>
                                <p><span className="font-medium">Courier:</span> {returnRequest.shipment?.courierName || "N/A"}</p>
                                <p><span className="font-medium">Tracking:</span> {returnRequest.shipment?.trackingNumber || "N/A"}</p>
                            </div>
                        </div>

                        <Separator />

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
                                            placeholder="Add an internal note..."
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
                            {isSubmitting ? "Updating..." : "Update Status"}
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
