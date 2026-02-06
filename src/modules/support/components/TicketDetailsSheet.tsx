import { useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store/store';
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Send } from "lucide-react";
import { format } from 'date-fns';
import {
    addTicketMessage,
    updateTicketStatus,
    type Ticket
} from '@/modules/support/store/ticketSlice';

interface TicketDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    ticket: Ticket | null;
}

export default function TicketDetailsSheet({ open, onOpenChange, ticket }: TicketDetailsSheetProps) {
    const dispatch = useDispatch<AppDispatch>();
    const [newMessage, setNewMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!ticket) return null;

    const handleStatusChange = async (value: string) => {
        await dispatch(updateTicketStatus({ id: ticket._id, status: value }));
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;
        setIsSubmitting(true);
        await dispatch(addTicketMessage({ id: ticket._id, message: newMessage }));
        setNewMessage('');
        setIsSubmitting(false);
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-[400px] sm:w-[540px] flex flex-col p-0">
                <SheetHeader className="p-6 pb-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <SheetTitle>{ticket.ticketId}</SheetTitle>
                            <SheetDescription className="mt-1">
                                Created on {format(new Date(ticket.createdAt), 'PPP')}
                            </SheetDescription>
                        </div>
                        <Select
                            defaultValue={ticket.status}
                            onValueChange={handleStatusChange}
                        >
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="OPEN">Open</SelectItem>
                                <SelectItem value="PENDING">Pending</SelectItem>
                                <SelectItem value="RESOLVED">Resolved</SelectItem>
                                <SelectItem value="CLOSED">Closed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-hidden flex flex-col">
                    <ScrollArea className="flex-1 p-6 pt-2">
                        {/* Ticket Info */}
                        <div className="space-y-4 mb-6">
                            <div>
                                <h4 className="text-sm font-medium mb-1">Subject</h4>
                                <p className="text-sm text-gray-700">{ticket.subject}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium mb-1">Description</h4>
                                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                                    {ticket.description}
                                </p>
                            </div>

                            {/* Product Info */}
                            {ticket.sellerOrderId && ticket.sellerOrderId.productId && (
                                <div className="border rounded-md p-3 flex gap-3 items-center">
                                    <img
                                        src={ticket.sellerOrderId.productId.images?.[0] || '/placeholder.png'}
                                        alt={ticket.sellerOrderId.productId.title}
                                        className="w-12 h-12 object-cover rounded"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                            {ticket.sellerOrderId.productId.title}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Store: {ticket.sellerId?.storeName || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Separator className="my-4" />

                        {/* Messages */}
                        <div className="space-y-4">
                            <h4 className="text-sm font-medium">Messages</h4>
                            {ticket.messages.length === 0 ? (
                                <p className="text-sm text-gray-400 italic text-center py-4">
                                    No messages yet.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {ticket.messages.map((msg) => (
                                        <div
                                            key={msg._id}
                                            className={`flex gap-3 ${msg.senderRole === 'ADMIN' || msg.senderRole === 'SUPPORT' ? 'flex-row-reverse' : ''}`}
                                        >
                                            <Avatar className="w-8 h-8">
                                                <AvatarFallback>
                                                    {msg.senderRole === 'USER' ? 'U' : 'A'}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className={`max-w-[80%] rounded-lg p-3 text-sm ${msg.senderRole === 'ADMIN' || msg.senderRole === 'SUPPORT'
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-gray-100'
                                                }`}>
                                                <p>{msg.message}</p>
                                                <p className={`text-[10px] mt-1 opacity-70 ${msg.senderRole === 'ADMIN' || msg.senderRole === 'SUPPORT'
                                                    ? 'text-primary-foreground'
                                                    : 'text-gray-500'
                                                    }`}>
                                                    {format(new Date(msg.timestamp), 'MMM d, h:mm a')}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </ScrollArea>

                    {/* Message Input */}
                    <div className="p-4 border-t bg-white">
                        <div className="flex gap-2">
                            <Textarea
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type your reply..."
                                className="resize-none"
                                rows={2}
                            />
                            <Button
                                size="icon"
                                className="h-auto w-12"
                                onClick={handleSendMessage}
                                disabled={isSubmitting || !newMessage.trim()}
                            >
                                {isSubmitting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
