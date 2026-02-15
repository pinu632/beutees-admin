import { useState } from "react";
import { useDispatch } from "react-redux";
import { useQuery } from "@apollo/client/react";
import type { AppDispatch } from "@/store/store";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { Loader2, Send } from "lucide-react";
import { updateTicketStatus, addTicketMessage } from "@/modules/support/store/ticketSlice";
import { GET_TICKET_MESSAGES } from "@/modules/support/graphql/queries";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface TicketDetails {
    _id: string;
    ticketId: string;
    subject: string;
    description: string;
    type: string;
    status: string;
    priority: string;
    source?: string | null;
    category?: string | null;
    subCategory?: string | null;
    createdAt: string;
    updatedAt: string;
    user?: {
        name?: string | null;
        email?: string | null;
    } | null;
    sellerOrder?: {
        _id: string;
        parentOrderId: string;
        status: string;
    } | null;
    orderItem?: {
        _id: string;
        titleSnapshot?: string | null;
        quantity?: number | null;
        price?: number | null;
        status?: string | null;
        refundAmount?: number | null;
        product?: {
            title?: string | null;
            images?: string[] | null;
            brandId?: {
                name?: string | null;
            } | null;
            seller?: {
                storeName?: string | null;
                ownerName?: string | null;
            } | null;
        } | null;
    } | null;
}

interface TicketMessage {
    _id: string;
    ticketId: string;
    senderType: string;
    senderId?: string | null;
    message: string;
    attachments?: string[];
    isInternal?: boolean;
    createdAt: string;
    updatedAt: string;
}

interface TicketDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    ticket: TicketDetails | null;
    loading?: boolean;
    error?: string | null;
    onUpdated?: () => void | Promise<void>;
}

export default function TicketDetailsSheet({
    open,
    onOpenChange,
    ticket,
    loading = false,
    error = null,
    onUpdated,
}: TicketDetailsSheetProps) {
    const dispatch = useDispatch<AppDispatch>();
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);

    const {
        data: messagesData,
        loading: messagesLoading,
        refetch: refetchMessages,
    } = useQuery(GET_TICKET_MESSAGES, {
        variables: { ticketId: ticket?._id || "" },
        skip: !open || !ticket?._id,
        fetchPolicy: "network-only",
    });

    //@ts-ignore
    const messages: TicketMessage[] = messagesData?.ticketMessages || [];

    const handleStatusChange = async (value: string) => {
        if (!ticket?._id) return;
        await dispatch(updateTicketStatus({ id: ticket._id, status: value }));
        if (onUpdated) {
            await onUpdated();
        }
    };

    const handleSendMessage = async () => {
        if (!ticket?._id || !newMessage.trim()) return;
        setIsSending(true);
        try {
            await dispatch(addTicketMessage({
                ticketId: ticket._id,
                message: newMessage.trim(),
                attachments: [],
                isInternal: false,
            })).unwrap();
            setNewMessage("");
            await refetchMessages();
        } finally {
            setIsSending(false);
        }
    };

    const getPriorityColor = (value: string) => {
        switch (value) {
            case "HIGH": return "bg-red-100 text-red-800";
            case "MEDIUM": return "bg-orange-100 text-orange-800";
            case "LOW": return "bg-green-100 text-green-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-none sm:w-[980px] lg:w-[1120px] p-0 flex flex-col"
            >
                <SheetHeader className="p-6 pb-3 border-b">
                    <div className="flex justify-between items-start gap-3">
                        <div>
                            <SheetTitle>{ticket?.ticketId || "Ticket Details"}</SheetTitle>
                            <SheetDescription className="mt-1">
                                {ticket?.createdAt ? `Created on ${format(new Date(ticket.createdAt), "PPP")}` : "Loading details"}
                            </SheetDescription>
                        </div>
                        <Select value={ticket?.status || ""} onValueChange={handleStatusChange} disabled={!ticket || loading}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="OPEN">Open</SelectItem>
                                <SelectItem value="ASSIGNED">Assigned</SelectItem>
                                <SelectItem value="PENDING_USER">Pending User</SelectItem>
                                <SelectItem value="PENDING_SELLER">Pending Seller</SelectItem>
                                <SelectItem value="ESCALATED">Escalated</SelectItem>
                                <SelectItem value="RESOLVED">Resolved</SelectItem>
                                <SelectItem value="CLOSED">Closed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </SheetHeader>

                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-5">
                    <div className="lg:col-span-2 p-6 space-y-4 overflow-y-auto border-r">
                        {loading ? (
                            <div className="flex items-center justify-center h-48 text-muted-foreground gap-2">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Loading ticket details...
                            </div>
                        ) : error ? (
                            <div className="flex items-center justify-center h-48 text-red-500">{error}</div>
                        ) : !ticket ? (
                            <div className="flex items-center justify-center h-48 text-muted-foreground">
                                Ticket details not found.
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline">{ticket.type}</Badge>
                                    <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                                        {ticket.priority}
                                    </Badge>
                                    <Badge variant="outline">{ticket.status}</Badge>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium mb-1">Subject</h4>
                                    <p className="text-sm text-gray-800">{ticket.subject}</p>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium mb-1">Description</h4>
                                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                                        {ticket.description}
                                    </p>
                                </div>

                                <Separator />

                                <div className="grid grid-cols-1 gap-3 text-sm">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Customer</p>
                                        <p>{ticket.user?.name || "N/A"}</p>
                                        <p className="text-muted-foreground">{ticket.user?.email || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Order Ref</p>
                                        <p className="font-mono">{ticket.sellerOrder?._id || "N/A"}</p>
                                        <p className="text-xs text-muted-foreground">Status: {ticket.sellerOrder?.status || "N/A"}</p>
                                    </div>
                                </div>

                                {ticket.orderItem ? (
                                    <>
                                        <Separator />
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-medium">Order Item</h4>
                                            <div className="border rounded-md p-3 flex gap-3 items-center">
                                                <img
                                                    src={ticket.orderItem.product?.images?.[0] || "/placeholder.png"}
                                                    alt={ticket.orderItem.titleSnapshot || ticket.orderItem.product?.title || "Product"}
                                                    className="w-14 h-14 object-cover rounded"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">
                                                        {ticket.orderItem.titleSnapshot || ticket.orderItem.product?.title || "Product"}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Brand: {ticket.orderItem.product?.brandId?.name || "N/A"}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Qty: {ticket.orderItem.quantity ?? "N/A"} | Price: {ticket.orderItem.price ?? "N/A"}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : null}
                            </>
                        )}
                    </div>

                    <div className="lg:col-span-3 min-h-0 flex flex-col">
                        <div className="px-6 pt-6 pb-3 border-b">
                            <h4 className="text-sm font-semibold">Messages</h4>
                        </div>

                        <ScrollArea className="flex-1 px-6 py-4">
                            {messagesLoading ? (
                                <div className="flex items-center justify-center h-40 text-muted-foreground gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Loading messages...
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex items-center justify-center h-40 text-muted-foreground">
                                    No messages yet.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {messages.map((msg) => {
                                        const isAgent = msg.senderType === "AGENT" || msg.senderType === "ADMIN" || msg.senderType === "SUPPORT";
                                        return (
                                            <div key={msg._id} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                                                <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${isAgent ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                                                    <p className="whitespace-pre-wrap">{msg.message}</p>
                                                    <p className={`text-[10px] mt-1 ${isAgent ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                                                        {format(new Date(msg.createdAt), "MMM d, h:mm a")}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </ScrollArea>

                        <div className="p-4 border-t">
                            <div className="flex gap-2">
                                <Textarea
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    className="resize-none min-h-[68px]"
                                />
                                <Button
                                    onClick={handleSendMessage}
                                    disabled={isSending || !newMessage.trim() || !ticket?._id}
                                    className="h-auto px-4"
                                >
                                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
