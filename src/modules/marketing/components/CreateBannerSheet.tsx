import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { campaignService } from "@/services/campaignService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const bannerSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    imageUrl: z.string().url("Must be a valid URL"),
    imageStyle: z.object({
        width: z.string().default("140%"),
        height: z.string().default("100%"),
        objectFit: z.enum(['cover', 'contain', 'fill', 'scale-down']).default('cover'),
    }),
    ctaText: z.string().min(1, "CTA Text is required"),
    ctaLink: z.string().min(1, "CTA Link is required"),
    backgroundColor: z.string().default("#699199"),
    accentColor: z.string().default("#D7FBFF"),
    leftSideWidth: z.string().default("45%"),
    priority: z.coerce.number().default(1),
    isActive: z.boolean().default(true),
    expireDate: z.string().optional(),
});

type BannerForm = z.infer<typeof bannerSchema>;

interface CreateBannerSheetProps {
    onBannerCreated?: () => void;
}

export function CreateBannerSheet({ onBannerCreated }: CreateBannerSheetProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<BannerForm>({
        // @ts-ignore
        resolver: zodResolver(bannerSchema),
        defaultValues: {
            title: "50% OFF",
            description: "Voucher for all facial treatments",
            imageUrl: "https://res.cloudinary.com/dxgcq5wuz/image/upload/v1769513824/ChatGPT_Image_Jan_27_2026_04_51_56_PM_1_jymqsd.png",
            imageStyle: {
                width: "140%",
                height: "100%",
                objectFit: "cover",
            },
            ctaText: "Redeem Now",
            ctaLink: "/offers/summer-sale",
            backgroundColor: "#699199",
            accentColor: "#D7FBFF",
            leftSideWidth: "45%",
            priority: 1,
            isActive: true,
        }
    });

    // Watch values for live preview
    const formValues = watch();

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            await campaignService.createBanner({
                ...data,
                // Ensure styles are passed correctly if needed by backend structure, 
                // assuming backend expects the flat structure or nested as defined in schema
                expireDate: data.expireDate ? new Date(data.expireDate).toISOString() : undefined,
            });
            reset();
            setOpen(false);
            if (onBannerCreated) onBannerCreated();
        } catch (error) {
            console.error("Failed to create banner", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Create Banner
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[400px] sm:min-w-[700px] md:min-w-[900px] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Create New Banner</SheetTitle>
                    <SheetDescription>
                        Create a promotional banner for the mobile app carousel.
                    </SheetDescription>
                </SheetHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                    {/* Form Section */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" {...register("title")} />
                            {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" {...register("description")} />
                            {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="imageUrl">Image URL</Label>
                            <Input id="imageUrl" {...register("imageUrl")} />
                            {errors.imageUrl && <p className="text-red-500 text-sm">{errors.imageUrl.message}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Width</Label>
                                <Input {...register("imageStyle.width")} placeholder="140%" />
                            </div>
                            <div className="space-y-2">
                                <Label>Height</Label>
                                <Input {...register("imageStyle.height")} placeholder="100%" />
                            </div>
                            <div className="space-y-2">
                                <Label>Object Fit</Label>
                                <Select
                                    onValueChange={(val) => setValue("imageStyle.objectFit", val as any)}
                                    defaultValue={formValues.imageStyle?.objectFit}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cover">Cover</SelectItem>
                                        <SelectItem value="contain">Contain</SelectItem>
                                        <SelectItem value="fill">Fill</SelectItem>
                                        <SelectItem value="scale-down">Scale Down</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="ctaText">CTA Text</Label>
                                <Input id="ctaText" {...register("ctaText")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="ctaLink">CTA Link</Label>
                                <Input id="ctaLink" {...register("ctaLink")} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="backgroundColor">Background Color</Label>
                                <div className="flex gap-2">
                                    <Input id="backgroundColor" {...register("backgroundColor")} />
                                    <Input
                                        type="color"
                                        className="w-12 p-1 cursor-pointer"
                                        value={formValues.backgroundColor}
                                        onChange={(e) => setValue("backgroundColor", e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="accentColor">Accent Color</Label>
                                <div className="flex gap-2">
                                    <Input id="accentColor" {...register("accentColor")} />
                                    <Input
                                        type="color"
                                        className="w-12 p-1 cursor-pointer"
                                        value={formValues.accentColor}
                                        onChange={(e) => setValue("accentColor", e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="leftSideWidth">Left Side Width</Label>
                                <Input id="leftSideWidth" {...register("leftSideWidth")} placeholder="45%" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="priority">Priority</Label>
                                <Input id="priority" type="number" {...register("priority")} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="expireDate">Expiry Date (Optional)</Label>
                            <Input id="expireDate" type="datetime-local" {...register("expireDate")} />
                        </div>

                        <div className="flex items-center space-x-2">
                            <Switch
                                id="isActive"
                                checked={formValues.isActive}
                                onCheckedChange={(checked) => setValue("isActive", checked)}
                            />
                            <Label htmlFor="isActive">Active</Label>
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Banner
                        </Button>
                    </form>

                    {/* Preview Section */}
                    <div className="bg-gray-100 dark:bg-neutral-900 rounded-xl p-6 flex flex-col items-center justify-start border">
                        <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">Mobile Preview</h3>

                        {/* Mobile Device Mockup */}
                        <div className="w-[375px] h-[667px] bg-white dark:bg-black border-4 border-gray-300 dark:border-gray-700 rounded-[3rem] overflow-hidden relative shadow-xl">
                            {/* Status Bar Mock */}
                            <div className="h-6 w-full bg-transparent flex justify-between px-6 items-center absolute top-2 z-10">
                                <span className="text-[10px] font-bold">9:41</span>
                                <div className="flex gap-1">
                                    <div className="w-4 h-2.5 bg-current rounded-[1px] opacity-80"></div>
                                    <div className="w-2.5 h-2.5 rounded-full border border-current opacity-80"></div>
                                </div>
                            </div>

                            {/* App Content Mock */}
                            <div className="mt-16 px-5">
                                {/* The Banner Card */}
                                <div
                                    className="w-full rounded-[20px] flex overflow-hidden shadow-lg relative h-[170px]"
                                    style={{ backgroundColor: formValues.backgroundColor }}
                                >
                                    {/* Left Column: Image */}
                                    <div
                                        className="relative overflow-hidden flex items-center justify-center pointer-events-none"
                                        style={{ width: formValues.leftSideWidth }}
                                    >
                                        {/* To simulate the react-native image style behavior specifically for width/height/objectFit being applied to the image itself */}
                                        <div className="w-full h-full relative">
                                            {formValues.imageUrl ? (
                                                <img
                                                    src={formValues.imageUrl}
                                                    alt="Preview"
                                                    style={{
                                                        width: formValues.imageStyle?.width,
                                                        height: formValues.imageStyle?.height,
                                                        objectFit: formValues.imageStyle?.objectFit as any,
                                                        maxWidth: 'none' // Allow it to overflow container if width > 100% like native
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-black/10 flex items-center justify-center text-xs text-white/50">
                                                    No Image
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Column: Content */}
                                    <div className="flex-1 p-4 flex flex-col justify-center max-w-[55%]">
                                        <h2
                                            className="font-bold text-white mb-2 leading-tight"
                                            style={{
                                                fontSize: '22px',
                                                textShadow: '0px 1px 2px rgba(0,0,0,0.1)'
                                            }}
                                        >
                                            {formValues.title || "Title"}
                                        </h2>
                                        <p
                                            className="text-sm line-clamp-3 leading-4 mb-3"
                                            style={{ color: '#E0F2FE' }}
                                        >
                                            {formValues.description || "Description text goes here..."}
                                        </p>

                                        <div
                                            className="self-start px-5 py-2 rounded-full shadow-sm text-[13px] font-bold uppercase tracking-wide cursor-pointer flex items-center justify-center"
                                            style={{
                                                backgroundColor: formValues.accentColor,
                                                color: '#002E33'
                                            }}
                                        >
                                            {formValues.ctaText || "BUTTON"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
