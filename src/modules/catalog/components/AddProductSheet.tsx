import { useState, useEffect } from 'react';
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
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createProduct } from '../store/productSlice';


interface AddProductSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface ProductFormData {
    title: string;
    description: string;
    price: number;
    brandId: string;
    categoryId: string;
    image: string; // Simplified for single image URL input
    isActive: boolean;
}

export function AddProductSheet({ open, onOpenChange }: AddProductSheetProps) {
    const dispatch = useAppDispatch();
    const { items: categories } = useAppSelector((state) => state.categories);
    const { items: brands } = useAppSelector((state) => state.brands);
    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProductFormData>({
        defaultValues: {
            isActive: true
        }
    });
    const [loading, setLoading] = useState(false);

    // Ensure options are loaded
    useEffect(() => {
        if (open) {
            // Optional: re-fetch if needed, or rely on parent page
        }
    }, [open]);

    const onSubmit = async (data: ProductFormData) => {
        setLoading(true);
        try {
            // Transform data for API
            const payload = {
                ...data,
                price: Number(data.price),
                images: [data.image], // Convert single string to array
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

                        <div className="flex items-end pb-2">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="isActive"
                                    onCheckedChange={(checked) => setValue('isActive', checked as boolean)}
                                    defaultChecked={true}
                                />
                                <label
                                    htmlFor="isActive"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                    Active Status
                                </label>
                            </div>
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
