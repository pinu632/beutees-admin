import { bulkCreateCategories } from '../store/categorySlice';
import { useQuery } from '@apollo/client/react';
import { GET_CATEGORIES } from '../graphql/queries';
import { Button } from "@/components/ui/button";
import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { AddCategorySheet } from '../components/AddCategorySheet';
import { Plus, Upload } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"; // Assuming standard UI table exists

interface Category {
    _id: string;
    name: string;
    image: string;
    description: string;
}

export default function CategoriesPage() {
    const dispatch = useAppDispatch();
    const { loading, error, data, refetch } = useQuery<{ categories: Category[] }>(GET_CATEGORIES);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    // Effect to refetch when sheet closes (simple way to sync with Redux actions for now)
    useEffect(() => {
        if (!isSheetOpen) {
            refetch();
        }
    }, [isSheetOpen, refetch]);

    const handleBulkCreate = () => {
        const dummyData = [
            {
                name: "Cleansers",
                image: "cleansers.jpg",
                description: "Face cleansers to remove dirt, oil, and makeup."
            },
        ];
        dispatch(bulkCreateCategories(dummyData));
    };

    return (
        <div className="p-8 space-y-8 bg-muted/30 min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>
                    <p className="text-muted-foreground text-sm">
                        Manage product categories used across the platform
                    </p>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleBulkCreate}>
                        <Upload className="mr-2 h-4 w-4" />
                        Bulk Add
                    </Button>
                    <Button onClick={() => setIsSheetOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Category
                    </Button>
                </div>
            </div>

            {/* Card Container */}
            <div className="bg-background border rounded-xl shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Description</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {loading && (
                            <TableRow>
                                <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                                    Loading categories...
                                </TableCell>
                            </TableRow>
                        )}

                        {error && (
                            <TableRow>
                                <TableCell colSpan={3} className="h-32 text-center text-red-500">
                                    {error?.message}
                                </TableCell>
                            </TableRow>
                        )}

                        {!loading && (!data?.categories || data.categories.length === 0) && (
                            <TableRow>
                                <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                                    No categories available. Start by adding one.
                                </TableCell>
                            </TableRow>
                        )}

                        {data?.categories?.map((category) => (
                            <TableRow
                                key={category._id}
                                className="hover:bg-muted/40 transition-colors"
                            >
                                <TableCell>
                                    <div className="h-12 w-12 rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                                        <img
                                            src={category.image || "https://placehold.co/48x48?text=IMG"}
                                            alt={category.name}
                                            className="h-full w-full object-cover"
                                            onError={(e) =>
                                                (e.currentTarget.src = "https://placehold.co/48x48?text=IMG")
                                            }
                                        />
                                    </div>
                                </TableCell>

                                <TableCell className="font-medium">
                                    {category.name}
                                </TableCell>

                                <TableCell className="text-muted-foreground text-sm max-w-md truncate">
                                    {category.description || "—"}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <AddCategorySheet open={isSheetOpen} onOpenChange={setIsSheetOpen} />
        </div>
    );
}
