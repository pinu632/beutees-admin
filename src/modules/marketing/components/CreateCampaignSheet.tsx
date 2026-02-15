import { useState, useEffect } from "react";
import { useForm, type SubmitHandler, type FieldValues, type Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, X, Plus, Search } from "lucide-react";
import { useQuery, useLazyQuery } from "@apollo/client/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Switch } from "@/components/ui/switch";
import { GET_CATEGORIES, GET_PRODUCTS } from "@/modules/catalog/graphql/queries";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";

interface Category {
    _id: string;
    name: string;
}

interface Product {
    _id: string;
    title: string;
    images: string[];
}

const campaignSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    type: z.enum(["BANNER", "COUPON", "PRODUCT_DISCOUNT", "CATEGORY_DISCOUNT"]),
    imageUrl: z.string().optional(),
    discount: z.object({
        type: z.enum(["PERCENTAGE", "FLAT"]),
        value: z.coerce.number(),
        maxDiscount: z.coerce.number().optional(),
    }).optional(),
    couponCode: z.string().optional(),
    platform: z.enum(["APP", "WEB", "ALL", "EMAIL", "NOTIFICATION"]).default("ALL"),
    minOrderValue: z.coerce.number().optional(),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    isActive: z.boolean().default(true),
    applicableCategories: z.array(z.string()).optional(),
    applicableProducts: z.array(z.string()).optional(),
});

type CampaignForm = z.infer<typeof campaignSchema>;

interface CreateCampaignSheetProps {
    onCampaignCreated?: () => void;
}

export function CreateCampaignSheet({ onCampaignCreated }: CreateCampaignSheetProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Data Fetching
    const { data: categoriesData } = useQuery<{ categories: Category[] }>(GET_CATEGORIES);
    const [searchProducts, { data: productsData, loading: productsLoading }] = useLazyQuery<{ products: Product[] }>(GET_PRODUCTS);

    const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
    const [productSearchTerm, setProductSearchTerm] = useState("");

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CampaignForm>({
        resolver: zodResolver(campaignSchema) as Resolver<CampaignForm>,
        defaultValues: {
            type: "CATEGORY_DISCOUNT",
            platform: "ALL",
            isActive: true,
            applicableCategories: [],
            applicableProducts: [],
        }
    });

    const selectedType = watch("type");
    const applicableCategories = watch("applicableCategories") || [];

    // Reset selections on type change
    useEffect(() => {
        if (selectedType !== 'CATEGORY_DISCOUNT') {
            setValue('applicableCategories', []);
        }
        if (selectedType !== 'PRODUCT_DISCOUNT') {
            setSelectedProducts([]);
            setValue('applicableProducts', []);
        }
    }, [selectedType, setValue]);


    // Product Search Debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            if (productSearchTerm) {
                searchProducts({ variables: { search: productSearchTerm, limit: 10 } });
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [productSearchTerm, searchProducts]);


    const handleCategoryToggle = (categoryId: string) => {
        const current = applicableCategories || [];
        const updated = current.includes(categoryId)
            ? current.filter(id => id !== categoryId)
            : [...current, categoryId];
        setValue('applicableCategories', updated);
    };

    const handleProductSelect = (product: Product) => {
        if (!selectedProducts.find(p => p._id === product._id)) {
            const updated = [...selectedProducts, product];
            setSelectedProducts(updated);
            setValue('applicableProducts', updated.map(p => p._id));
        }
    };

    const handleProductRemove = (productId: string) => {
        const updated = selectedProducts.filter(p => p._id !== productId);
        setSelectedProducts(updated);
        setValue('applicableProducts', updated.map(p => p._id));
    };

    const onSubmit: SubmitHandler<FieldValues> = async (rawData) => {
        const data = rawData as CampaignForm;
        setLoading(true);
        try {
            await campaignService.createCampaign({
                ...data,
                startDate: new Date(data.startDate).toISOString(),
                endDate: new Date(data.endDate).toISOString(),
                discount: data.discount?.value ? data.discount : undefined,
                applicableCategories: data.applicableCategories?.length ? data.applicableCategories : undefined,
                applicableProducts: data.applicableProducts?.length ? data.applicableProducts : undefined,
            });
            reset();
            setOpen(false);
            if (onCampaignCreated) onCampaignCreated();
        } catch (error) {
            console.error("Failed to create campaign", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button>Create Campaign</Button>
            </SheetTrigger>
            <SheetContent className="w-[400px] sm:min-w-[640px] md:min-w-[800px] lg:min-w-[1000px] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Create New Campaign</SheetTitle>
                    <SheetDescription>
                        Launch a new marketing campaign. Fill in the details below.
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4 mt-6">
                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="title">Campaign Title</Label>
                        <Input id="title" {...register("title")} placeholder="e.g., Summer Sale 2024" />
                        {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-1">
                        <Label htmlFor="type">Campaign Type</Label>
                        <Select onValueChange={(val) => setValue("type", val as CampaignForm['type'])} defaultValue="CATEGORY_DISCOUNT">
                            <SelectTrigger>
                                <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="BANNER">Banner</SelectItem>
                                <SelectItem value="COUPON">Coupon</SelectItem>
                                <SelectItem value="PRODUCT_DISCOUNT">Product Discount</SelectItem>
                                <SelectItem value="CATEGORY_DISCOUNT">Category Discount</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.type && <p className="text-red-500 text-sm">{errors.type.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-1">
                        <Label htmlFor="platform">Platform</Label>
                        <Select onValueChange={(val) => setValue("platform", val as CampaignForm['platform'])} defaultValue="ALL">
                            <SelectTrigger>
                                <SelectValue placeholder="Platform" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All</SelectItem>
                                <SelectItem value="APP">App</SelectItem>
                                <SelectItem value="WEB">Web</SelectItem>
                                <SelectItem value="EMAIL">Email</SelectItem>
                                <SelectItem value="NOTIFICATION">Notification</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2 col-span-1">
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input id="startDate" type="datetime-local" {...register("startDate")} />
                        {errors.startDate && <p className="text-red-500 text-sm">{errors.startDate.message}</p>}
                    </div>
                    <div className="space-y-2 col-span-1">
                        <Label htmlFor="endDate">End Date</Label>
                        <Input id="endDate" type="datetime-local" {...register("endDate")} />
                        {errors.endDate && <p className="text-red-500 text-sm">{errors.endDate.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-1">
                        <Label htmlFor="minOrderValue">Min Order Value</Label>
                        <Input id="minOrderValue" type="number" {...register("minOrderValue")} placeholder="0" />
                    </div>

                    {selectedType === 'COUPON' && (
                        <div className="space-y-2 col-span-1">
                            <Label htmlFor="couponCode">Coupon Code</Label>
                            <Input id="couponCode" {...register("couponCode")} placeholder="e.g., SUMMER25" />
                        </div>
                    )}


                    {/* Category Selection */}
                    {selectedType === 'CATEGORY_DISCOUNT' && (
                        <div className="space-y-2 border p-3 rounded-md bg-gray-50 dark:bg-neutral-900 col-span-2">
                            <Label>Applicable Categories</Label>
                            <ScrollArea className="h-40 w-full rounded-md border p-2 bg-white dark:bg-black">
                                <div className="space-y-2">
                                    {categoriesData?.categories?.map((cat: Category) => (
                                        <div key={cat._id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={cat._id}
                                                checked={applicableCategories.includes(cat._id)}
                                                onCheckedChange={() => handleCategoryToggle(cat._id)}
                                            />
                                            <label
                                                htmlFor={cat._id}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                            >
                                                {cat.name}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                            {errors.applicableCategories && (
                                <p className="text-red-500 text-sm">{errors.applicableCategories.message}</p>
                            )}
                        </div>
                    )}

                    {/* Product Selection */}
                    {selectedType === 'PRODUCT_DISCOUNT' && (
                        <div className="space-y-3 border p-3 rounded-md bg-gray-50 dark:bg-neutral-900 col-span-2">
                            <Label>Applicable Products</Label>

                            {/* Search Input */}
                            <div className="relative">
                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search products..."
                                    className="pl-8"
                                    value={productSearchTerm}
                                    onChange={(e) => setProductSearchTerm(e.target.value)}
                                />
                            </div>

                            {/* Search Results */}
                            {productSearchTerm && (
                                <ScrollArea className="h-40 w-full rounded-md border p-2 bg-white dark:bg-black">
                                    {productsLoading ? (
                                        <div className="flex justify-center p-2"><Loader2 className="h-4 w-4 animate-spin" /></div>
                                    ) : (
                                        <div className="space-y-2">
                                            {productsData?.products?.map((prod: Product) => (
                                                <div
                                                    key={prod._id}
                                                    className="flex items-center justify-between p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer"
                                                    onClick={() => handleProductSelect(prod)}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        {prod.images?.[0] && (
                                                            <img src={prod.images[0]} alt={prod.title} className="h-8 w-8 object-cover rounded" />
                                                        )}
                                                        <span className="text-sm truncate max-w-[180px]">{prod.title}</span>
                                                    </div>
                                                    <Plus className="h-4 w-4" />
                                                </div>
                                            ))}
                                            {!productsLoading && productsData?.products?.length === 0 && (
                                                <p className="text-xs text-center text-muted-foreground">No products found.</p>
                                            )}
                                        </div>
                                    )}
                                </ScrollArea>
                            )}

                            {/* Selected Products List */}
                            {selectedProducts.length > 0 && (
                                <div>
                                    <Label className="text-xs text-muted-foreground">Selected Products ({selectedProducts.length})</Label>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {selectedProducts.map(prod => (
                                            <div key={prod._id} className="flex items-center gap-1 bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs">
                                                <span>{prod.title.substring(0, 15)}...</span>
                                                <X
                                                    className="h-3 w-3 cursor-pointer hover:text-red-500"
                                                    onClick={() => handleProductRemove(prod._id)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}


                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Input id="description" {...register("description")} placeholder="Describe the campaign..." />
                    </div>

                    <div className="space-y-2 col-span-2">
                        <Label htmlFor="imageUrl">Image URL</Label>
                        <Input id="imageUrl" {...register("imageUrl")} placeholder="https://example.com/image.jpg" />
                    </div>

                    {/* Discount Section - Only show if type implies discount */}
                    {(selectedType === 'PRODUCT_DISCOUNT' || selectedType === 'CATEGORY_DISCOUNT' || selectedType === 'COUPON') && (
                        <div className="p-4 border rounded-lg space-y-4 bg-gray-50 dark:bg-neutral-800 col-span-2 grid grid-cols-2 gap-4">
                            <h4 className="font-medium text-sm col-span-2">Discount Details</h4>
                            <div className="space-y-2 col-span-1">
                                <Label>Type</Label>
                                <Select onValueChange={(val) => setValue("discount.type", val as 'PERCENTAGE' | 'FLAT')} defaultValue="PERCENTAGE">
                                    <SelectTrigger>
                                        <SelectValue placeholder="Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                                        <SelectItem value="FLAT">Flat Amount</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 col-span-1">
                                <Label>Value</Label>
                                <Input type="number" {...register("discount.value")} placeholder="0" />
                            </div>
                            <div className="space-y-2 col-span-2">
                                <Label>Max Discount (Optional)</Label>
                                <Input type="number" {...register("discount.maxDiscount")} placeholder="0" />
                            </div>
                        </div>
                    )}

                    <div className="flex items-center space-x-2 col-span-2">
                        <Switch id="isActive" defaultChecked={true} onCheckedChange={(checked) => setValue("isActive", checked)} />
                        <Label htmlFor="isActive">Active</Label>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 col-span-2">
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
