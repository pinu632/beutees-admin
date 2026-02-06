import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
// import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea"; // Assuming you have this or standard textarea
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { campaignService } from "@/services/campaignService";
// import { useToast } from "@/components/ui/use-toast"; // Assuming toast exists

const campaignSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    brandId: z.string().min(1, "Brand is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    discountPercentage: z.string().transform((val) => Number(val)).pipe(z.number().min(0).max(100)).optional(),
    // products: z.array(z.string()).optional(), // Identifying products for now might be complex, skipping or assuming generic input for now
});

type CampaignForm = z.infer<typeof campaignSchema>;

// Mock brands removed
import { brandService, type Brand } from "@/services/brandService";

interface CreateCampaignSheetProps {
    onCampaignCreated?: () => void;
}

export function CreateCampaignSheet({ onCampaignCreated }: CreateCampaignSheetProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [brands, setBrands] = useState<Brand[]>([]);

    useEffect(() => {
        if (open) {
            const fetchBrands = async () => {
                try {
                    const data = await brandService.getAllBrands();
                    setBrands(Array.isArray(data) ? data : data.brands || []);
                } catch (error) {
                    console.error("Failed to fetch brands", error);
                }
            };
            fetchBrands();
        }
    }, [open]);

    // const { toast } = useToast();

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<CampaignForm>({
        //@ts-ignore
        resolver: zodResolver(campaignSchema),
    });

    const onSubmit = async (data: CampaignForm) => {
        setLoading(true);
        try {
            await campaignService.createCampaign({
                ...data,
                startDate: new Date(data.startDate).toISOString(),
                endDate: new Date(data.endDate).toISOString(),
            });
            // toast({ title: "Success", description: "Campaign created successfully" });
            reset();
            setOpen(false);
            if (onCampaignCreated) onCampaignCreated();
        } catch (error) {
            console.error("Failed to create campaign", error);
            // toast({ title: "Error", description: "Failed to create campaign", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    // To properly fetch brands, we assume there's a BrandService or similar. 
    // Using mock brands for now as requested to focus on campaign structure.

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button>Create Campaign</Button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-[540px] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Create New Campaign</SheetTitle>
                    <SheetDescription>
                        Launch a new marketing campaign. Fill in the details below.
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6 mt-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Campaign Title</Label>
                        <Input id="title" {...register("title")} placeholder="e.g., Summer Sale 2024" />
                        {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="brandId">Brand</Label>
                        <Select onValueChange={(val) => setValue("brandId", val)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Brand" />
                            </SelectTrigger>
                            <SelectContent>
                                {brands.map((brand) => (
                                    <SelectItem key={brand._id} value={brand._id}>
                                        {brand.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.brandId && <p className="text-red-500 text-sm">{errors.brandId.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate">Start Date</Label>
                            <Input id="startDate" type="datetime-local" {...register("startDate")} />
                            {errors.startDate && <p className="text-red-500 text-sm">{errors.startDate.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="endDate">End Date</Label>
                            <Input id="endDate" type="datetime-local" {...register("endDate")} />
                            {errors.endDate && <p className="text-red-500 text-sm">{errors.endDate.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="discountPercentage">Discount Percentage (%)</Label>
                        <Input
                            id="discountPercentage"
                            type="number"
                            {...register("discountPercentage")}
                            placeholder="0"
                            min="0"
                            max="100"
                        />
                        {errors.discountPercentage && <p className="text-red-500 text-sm">{errors.discountPercentage.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Input id="description" {...register("description")} placeholder="Describe the campaign..." />
                        {/* Using Input for now, could be Textarea if available */}
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="outline" type="button" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Campaign
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
