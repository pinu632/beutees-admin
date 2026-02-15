import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_ALL_TICKETS, GET_TICKET_DETAILS } from "@/modules/support/graphql/queries";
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
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import TicketDetailsSheet from "../components/TicketDetailsSheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface TicketListItem {
    _id: string;
    ticketId: string;
    subject: string;
    description: string;
    type: string;
    status: string;
    priority: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        name?: string;
        email?: string;
    } | null;
    orderItem?: {
        titleSnapshot?: string;
    } | null;
}

export default function TicketsPage() {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
    const [selectedTicketPreview, setSelectedTicketPreview] = useState<TicketListItem | null>(null);

    const [status, setStatus] = useState<string>("all");
    const [priority, setPriority] = useState<string>("all");
    const [assignedAgentId, setAssignedAgentId] = useState<string>("");

    const { data, loading, error, refetch } = useQuery(GET_ALL_TICKETS, {
        variables: {
            status: status === "all" ? null : status,
            priority: priority === "all" ? null : priority,
            assignedAgentId: assignedAgentId.trim() || null,
        },
    });

    //@ts-ignore
    const tickets: TicketListItem[] = data?.allTickets || [];
    const {
        data: ticketDetailsData,
        loading: ticketDetailsLoading,
        error: ticketDetailsError,
        refetch: refetchTicketDetails,
    } = useQuery(GET_TICKET_DETAILS, {
        variables: { id: selectedTicketId },
        skip: !selectedTicketId,
    });

    const handleViewTicket = (ticket: TicketListItem) => {
        setSelectedTicketId(ticket._id);
        setSelectedTicketPreview(ticket);
        setIsSheetOpen(true);
    };

    const handleSheetOpenChange = (open: boolean) => {
        setIsSheetOpen(open);
        if (!open) {
            setSelectedTicketId(null);
            setSelectedTicketPreview(null);
            refetch();
        }
    };

    const getStatusColor = (value: string) => {
        switch (value) {
            case "OPEN": return "bg-blue-100 text-blue-800";
            case "ASSIGNED": return "bg-indigo-100 text-indigo-800";
            case "PENDING_USER": return "bg-amber-100 text-amber-800";
            case "PENDING_SELLER": return "bg-orange-100 text-orange-800";
            case "ESCALATED": return "bg-red-100 text-red-800";
            case "RESOLVED": return "bg-green-100 text-green-800";
            case "CLOSED": return "bg-gray-100 text-gray-800";
            default: return "bg-gray-100 text-gray-800";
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

    return (
        <div className="space-y-6 p-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Tickets</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="OPEN">Open</SelectItem>
                        <SelectItem value="ASSIGNED">Assigned</SelectItem>
                        <SelectItem value="PENDING_USER">Pending User</SelectItem>
                        <SelectItem value="PENDING_SELLER">Pending Seller</SelectItem>
                        <SelectItem value="ESCALATED">Escalated</SelectItem>
                        <SelectItem value="RESOLVED">Resolved</SelectItem>
                        <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by priority" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Priority</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="LOW">Low</SelectItem>
                    </SelectContent>
                </Select>

                <Input
                    placeholder="Assigned Agent ID (optional)"
                    value={assignedAgentId}
                    onChange={(e) => setAssignedAgentId(e.target.value)}
                />
            </div>

            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Ticket ID</TableHead>
                            <TableHead>Subject</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Last Updated</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {tickets.map((ticket) => (
                            <TableRow key={ticket._id}>
                                <TableCell className="font-medium">{ticket.ticketId}</TableCell>
                                <TableCell>{ticket.subject}</TableCell>
                                <TableCell>{ticket.type}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                                        {ticket.priority}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={getStatusColor(ticket.status)}>
                                        {ticket.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{format(new Date(ticket.updatedAt), "MMM dd, yyyy")}</TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleViewTicket(ticket)}
                                    >
                                        View
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {tickets.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center">
                                    No tickets found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <TicketDetailsSheet
                open={isSheetOpen}
                onOpenChange={handleSheetOpenChange}
                //@ts-ignore
                ticket={ticketDetailsData?.ticket || selectedTicketPreview || null}
                loading={ticketDetailsLoading}
                error={ticketDetailsError?.message || null}
                onUpdated={async () => {
                    await refetchTicketDetails();
                    await refetch();
                }}
            />
        </div>
    );
}
