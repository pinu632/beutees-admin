import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useAppDispatch } from '@/store/hooks';
import { createCategory } from '../store/categorySlice';

interface AddCategorySheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface FormData {
    name: string;
    image: string;
    description: string;
}

export function AddCategorySheet({ open, onOpenChange }: AddCategorySheetProps) {
    const dispatch = useAppDispatch();
    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>();
    const [loading, setLoading] = useState(false);

    const onSubmit = async (data: FormData) => {
        setLoading(true);
        try {
            await dispatch(createCategory(data)).unwrap();
            reset();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to create category:', error);
            // Handle error (e.g., toast notification)
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Add New Category</SheetTitle>
                    <SheetDescription>
                        Create a new product category. Click save when you're done.
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-6">
                    <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">Name</label>
                        <Input
                            id="name"
                            {...register("name", { required: "Name is required" })}
                            placeholder="e.g. Cleansers"
                        />
                        {errors.name && <span className="text-red-500 text-xs">{errors.name.message}</span>}
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="image" className="text-sm font-medium">Image URL/Name</label>
                        <Input
                            id="image"
                            {...register("image", { required: "Image is required" })}
                            placeholder="e.g. cleansers.jpg"
                        />
                        {errors.image && <span className="text-red-500 text-xs">{errors.image.message}</span>}
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="description" className="text-sm font-medium">Description</label>
                        <Input
                            id="description"
                            {...register("description")}
                            placeholder="Description..."
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Create Category'}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
