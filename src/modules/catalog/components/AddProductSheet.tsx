import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppDispatch } from '@/store/hooks';
import { createProduct } from '../store/productSlice';
import { useQuery } from '@apollo/client/react';
import { GET_BRANDS, GET_CATEGORIES } from '../graphql/queries';

interface AddProductSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface ProductFormData {
    title: string;
    description: string;
    price: number;
    discountPrice?: number;
    brandId: string;
    categoryId: string;
    sellerId: string;
    image: string; // Simplified for single image URL input
    isActive: boolean;
    tags: string; // Comma separated for input
    ingredients: string; // Comma separated
    skinType: string; // Comma separated
    howToUse: string;
    ratingAverage?: number;
    ratingCount?: number;
}

export function AddProductSheet({ open, onOpenChange }: AddProductSheetProps) {
    const dispatch = useAppDispatch();

    // GraphQL Data
    const { data: catData } = useQuery(GET_CATEGORIES);
    //@ts-ignore
    const categories: any[] = catData?.categories || [];

    const { data: brandData } = useQuery(GET_BRANDS);
    //@ts-ignore
    const brands: any[] = brandData?.brands || [];

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProductFormData>({
        defaultValues: {
            isActive: true,
            ratingAverage: 4.5,
            ratingCount: 0,
            sellerId: "6987309d6b3633030ebe5ada" // Default sample seller ID
        }
    });
    const [loading, setLoading] = useState(false);

    const onSubmit = async (data: ProductFormData) => {
        setLoading(true);
        try {
            // Transform data for API
            const payload = {
                ...data,
                price: Number(data.price),
                discountPrice: data.discountPrice ? Number(data.discountPrice) : undefined,
                ratingAverage: data.ratingAverage ? Number(data.ratingAverage) : undefined,
                ratingCount: data.ratingCount ? Number(data.ratingCount) : undefined,
                images: [data.image], // Convert single string to array
                tags: data.tags ? data.tags.split(',').map(s => s.trim()) : [],
                ingredients: data.ingredients ? data.ingredients.split(',').map(s => s.trim()) : [],
                skinType: data.skinType ? data.skinType.split(',').map(s => s.trim()) : [],
            };

            await dispatch(createProduct(payload)).unwrap();
            reset();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to create product:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="overflow-y-auto w-full sm:max-w-[700px] sm:w-[700px]">
                <SheetHeader>
                    <SheetTitle>Add New Product</SheetTitle>
                    <SheetDescription>
                        Add a new product to your catalog.
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="title" className="text-sm font-medium">Product Title</label>
                            <Input
                                id="title"
                                {...register("title", { required: "Title is required" })}
                                placeholder="e.g. Ultra Hydrating Moisturizer"
                            />
                            {errors.title && <span className="text-red-500 text-xs">{errors.title.message}</span>}
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="description" className="text-sm font-medium">Description</label>
                            <Textarea
                                id="description"
                                {...register("description", { required: "Description is required" })}
                                placeholder="Product details..."
                                className="min-h-[100px]"
                            />
                            {errors.description && <span className="text-red-500 text-xs">{errors.description.message}</span>}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <Select onValueChange={(val) => setValue('categoryId', val)} required>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat._id} value={cat._id}>{cat.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Brand</label>
                            <Select onValueChange={(val) => setValue('brandId', val)} required>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select brand" />
                                </SelectTrigger>
                                <SelectContent>
                                    {brands.map((brand) => (
                                        <SelectItem key={brand._id} value={brand._id}>{brand.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="price" className="text-sm font-medium">Price</label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                {...register("price", { required: "Price is required", min: 0 })}
                                placeholder="₹0.00"
                            />
                            {errors.price && <span className="text-red-500 text-xs">{errors.price.message}</span>}
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="discountPrice" className="text-sm font-medium">Discount Price</label>
                            <Input
                                id="discountPrice"
                                type="number"
                                step="0.01"
                                {...register("discountPrice")}
                                placeholder="₹0.00"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="image" className="text-sm font-medium">Image URL</label>
                        <Input
                            id="image"
                            {...register("image", { required: "Image URL is required" })}
                            placeholder="https://..."
                        />
                        {errors.image && <span className="text-red-500 text-xs">{errors.image.message}</span>}
                    </div>

                    {/* Additional Details */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="tags" className="text-sm font-medium">Tags (comma separated)</label>
                            <Input
                                id="tags"
                                {...register("tags")}
                                placeholder="demo, cleanser, nars-style"
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="ingredients" className="text-sm font-medium">Ingredients (comma separated)</label>
                            <Input
                                id="ingredients"
                                {...register("ingredients")}
                                placeholder="Aqua, Glycerin..."
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="skinType" className="text-sm font-medium">Skin Type (comma separated)</label>
                        <Input
                            id="skinType"
                            {...register("skinType")}
                            placeholder="normal, combination"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="howToUse" className="text-sm font-medium">How To Use</label>
                        <Textarea
                            id="howToUse"
                            {...register("howToUse")}
                            placeholder="Apply to damp skin..."
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="sellerId" className="text-sm font-medium">Seller ID</label>
                        <Input
                            id="sellerId"
                            {...register("sellerId", { required: "Seller ID is required" })}
                            placeholder="Seller ID"
                        />
                    </div>

                    <div className="flex items-center space-x-2 pt-2">
                        <Checkbox
                            id="isActive"
                            onCheckedChange={(checked) => setValue('isActive', checked as boolean)}
                            defaultChecked={true}
                        />
                        <label
                            htmlFor="isActive"
                            className="text-sm font-medium leading-none"
                        >
                            Active Status
                        </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Product'}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
