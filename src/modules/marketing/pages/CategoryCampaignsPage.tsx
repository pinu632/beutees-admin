import { useEffect, useState } from "react";
import { Calendar, Tag, Loader2 } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CreateCampaignSheet } from "../components/CreateCampaignSheet";
import { campaignService, type Campaign } from "@/services/campaignService";
import { format } from "date-fns";

export default function CategoryCampaignsPage() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCampaigns = async () => {
        setLoading(true);
        try {
            const data = await campaignService.getAllCampaigns();
            setCampaigns(data.campaigns || []);
        } catch (error) {
            console.error("Failed to fetch campaigns", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCampaigns();
    }, []);

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your marketing campaigns and promotions.
                    </p>
                </div>
                <CreateCampaignSheet onCampaignCreated={fetchCampaigns} />
            </div>

            <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Campaign</TableHead>
                            <TableHead>Brand</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>Discount</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Loading campaigns...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : campaigns.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-64 text-center">
                                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                                        <Tag className="w-12 h-12 mb-4 opacity-20" />
                                        <h3 className="text-lg font-medium text-foreground">No campaigns found</h3>
                                        <p className="mt-1">Create your first campaign to get started.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            campaigns.map((campaign) => (
                                <TableRow key={campaign._id}>
                                    <TableCell>
                                        <div className="font-medium">{campaign.title}</div>
                                        {campaign.description && (
                                            <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                                                {campaign.description}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {typeof campaign.brandId === 'object' ? campaign.brandId.name : 'Unknown Brand'}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col text-sm">
                                            <div className="flex items-center gap-1 text-muted-foreground">
                                                <Calendar className="w-3 h-3" />
                                                <span>{format(new Date(campaign.startDate), "MMM d, yyyy")}</span>
                                            </div>
                                            <span className="text-xs text-muted-foreground pl-4">to</span>
                                            <div className="flex items-center gap-1 text-muted-foreground">
                                                <Calendar className="w-3 h-3" />
                                                <span>{format(new Date(campaign.endDate), "MMM d, yyyy")}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {campaign.discountPercentage ? (
                                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                                                {campaign.discountPercentage}% OFF
                                            </Badge>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={campaign.isActive ? "default" : "outline"} className={campaign.isActive ? "bg-blue-600" : ""}>
                                            {campaign.isActive ? "Active" : "Inactive"}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
