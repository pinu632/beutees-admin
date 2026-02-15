import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { bulkCreateProducts, setFilters, clearFilters } from '../store/productSlice';
import { useQuery } from '@apollo/client/react';
import { GET_PRODUCTS, GET_CATEGORIES, GET_BRANDS } from '../graphql/queries';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AddProductSheet } from '../components/AddProductSheet';
import { ViewProductSheet } from '../components/ViewProductSheet';
import { Upload, Search, Filter, X } from 'lucide-react';

interface Product {
    _id: string;
    title: string;
    description: string;
    images: string[];
    price: number;
    discountPrice?: number;
    ratingAverage: number;
    ratingCount: number;
    isActive: boolean;
    brandId: {
        name: string;
    };
    categoryId: {
        name: string;
    };
}

export default function ProductsPage() {
    const dispatch = useAppDispatch();
    const { filters } = useAppSelector((state) => state.products);

    // Fetch Categories via GraphQL
    const { data: catData } = useQuery<{ categories: any[] }>(GET_CATEGORIES);
    const categories: any[] = catData?.categories || [];

    // Fetch Brands via GraphQL
    const { data: brandData } = useQuery<{ brands: any[] }>(GET_BRANDS);
    const brands: any[] = brandData?.brands || [];

    // Construct query variables
    const queryVariables = {
        page: 1,
        limit: 100,
        search: filters.search || undefined,
        category: filters.category && filters.category.length > 0 ? filters.category : undefined,
        brand: filters.brand && filters.brand.length > 0 ? filters.brand : undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        sort: filters.sort
    };

    const { loading: productsLoading, error: productsError, data, refetch } = useQuery<{ products: Product[] }>(GET_PRODUCTS, {
        variables: queryVariables,
        fetchPolicy: "network-only" // Ensure fresh data on filter change
    });

    const products = data?.products || [];

    // Local state for filters to allow applying price range on demand, etc.
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
    const [viewProduct, setViewProduct] = useState<any | null>(null);

    // Removed Redux fetch dispatch for categories/brands as we use useQuery now

    useEffect(() => {
        refetch();
    }, [filters, refetch]);

    const handleBulkCreate = () => {
        const dummyData = [
            {
                "title": "Body Lotion Demo",
                "description": "This cult-favourite, bestselling NARS Blush delivers a weightless, natural-looking rush of cheek colour.",
                "brandId": brands[0]?._id, // Fallback
                "categoryId": categories[0]?._id, // Fallback
                "price": 720.00,
                "images": ["https://res.cloudinary.com/dxgcq5wuz/image/upload/v1769515124/beautees/2148619975_la5l9t.jpg"],
                "ratingAverage": 4.8,
                "ratingCount": 2,
                "isActive": true
            },
        ];

        if (dummyData[0].brandId && dummyData[0].categoryId) {
            dispatch(bulkCreateProducts(dummyData));
        }
    };

    const handleFilterChange = (key: string, value: any) => {
        dispatch(setFilters({ [key]: value }));
    };

    const toggleCategory = (catId: string) => {
        const currentCats = filters.category || [];
        const newCats = currentCats.includes(catId)
            ? currentCats.filter((id: string) => id !== catId)
            : [...currentCats, catId];
        handleFilterChange('category', newCats);
    };

    const toggleBrand = (brandId: string) => {
        const currentBrands = filters.brand || [];
        const newBrands = currentBrands.includes(brandId)
            ? currentBrands.filter((id: string) => id !== brandId)
            : [...currentBrands, brandId];
        handleFilterChange('brand', newBrands);
    };

    const handlePriceApply = () => {
        dispatch(setFilters({
            minPrice: priceRange.min ? Number(priceRange.min) : undefined,
            maxPrice: priceRange.max ? Number(priceRange.max) : undefined
        }));
    };

    const clearAllFilters = () => {
        dispatch(clearFilters());
        setPriceRange({ min: '', max: '' });
    };

    const selectedCategoryCount = filters.category?.length || 0;
    const selectedBrandCount = filters.brand?.length || 0;

    return (
        <div className="p-8 space-y-6 bg-muted/30 min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
                    <p className="text-muted-foreground text-sm">
                        Manage your product catalog, inventory, and pricing.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={handleBulkCreate}>
                        <Upload className="mr-2 h-4 w-4" />
                        Bulk Add Demo
                    </Button>
                    <Button onClick={() => setIsAddSheetOpen(true)}>
                        Add Product
                    </Button>
                </div>
            </div>

            {/* Top Toolbar: Search & Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex flex-1 items-center gap-2 w-full md:w-auto">
                    {/* Search */}
                    <div className="relative w-full md:w-[300px]">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search products..."
                            className="pl-9 bg-background"
                            value={filters.search || ''}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
                    {/* Category Filter */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="h-10 border-dashed">
                                <Filter className="mr-2 h-4 w-4" />
                                Category
                                {selectedCategoryCount > 0 && (
                                    <>
                                        <div className="mx-2 h-4 w-[1px] bg-accent-foreground/30" />
                                        <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                                            {selectedCategoryCount}
                                        </Badge>
                                        <div className="hidden lg:flex gap-1 bg-transparent">
                                            {selectedCategoryCount > 2 ? (
                                                <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                                    {selectedCategoryCount} selected
                                                </Badge>
                                            ) : (
                                                categories
                                                    .filter((c: any) => filters.category?.includes(c._id))
                                                    .map((c: any) => (
                                                        <Badge variant="secondary" key={c._id} className="rounded-sm px-1 font-normal">
                                                            {c.name}
                                                        </Badge>
                                                    ))
                                            )}
                                        </div>
                                    </>
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-[200px]">
                            <DropdownMenuLabel>Filter Categories</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {categories.map((cat: any) => (
                                <DropdownMenuCheckboxItem
                                    key={cat._id}
                                    checked={filters.category?.includes(cat._id) || false}
                                    onCheckedChange={() => toggleCategory(cat._id)}
                                >
                                    {cat.name}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Brand Filter */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="h-10 border-dashed">
                                Brand
                                {selectedBrandCount > 0 && (
                                    <>
                                        <div className="mx-2 h-4 w-[1px] bg-accent-foreground/30" />
                                        <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                                            {selectedBrandCount}
                                        </Badge>
                                        <div className="hidden lg:flex gap-1 bg-transparent">
                                            {selectedBrandCount > 2 ? (
                                                <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                                    {selectedBrandCount} selected
                                                </Badge>
                                            ) : (
                                                brands
                                                    .filter((b: any) => filters.brand?.includes(b._id))
                                                    .map((b: any) => (
                                                        <Badge variant="secondary" key={b._id} className="rounded-sm px-1 font-normal">
                                                            {b.name}
                                                        </Badge>
                                                    ))
                                            )}
                                        </div>
                                    </>
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-[200px]">
                            <DropdownMenuLabel>Filter Brands</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {brands.map((brand: any) => (
                                <DropdownMenuCheckboxItem
                                    key={brand._id}
                                    checked={filters.brand?.includes(brand._id) || false}
                                    onCheckedChange={() => toggleBrand(brand._id)}
                                >
                                    {brand.name}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Price Range */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="h-10 border-dashed">
                                Price
                                {(filters.minPrice || filters.maxPrice) && (
                                    <>
                                        <div className="mx-2 h-4 w-[1px] bg-accent-foreground/30" />
                                        <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                            {filters.minPrice ? `₹${filters.minPrice}` : '₹0'} - {filters.maxPrice ? `₹${filters.maxPrice}` : '∞'}
                                        </Badge>
                                    </>
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[240px] p-4">
                            <DropdownMenuLabel>Price Range</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <div className="flex gap-2 pt-2">
                                <Input
                                    type="number"
                                    placeholder="Min"
                                    className="h-8"
                                    value={priceRange.min}
                                    onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                                />
                                <span className="text-muted-foreground">-</span>
                                <Input
                                    type="number"
                                    placeholder="Max"
                                    className="h-8"
                                    value={priceRange.max}
                                    onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                                />
                            </div>
                            <Button size="sm" className="w-full mt-3" onClick={handlePriceApply}>Apply</Button>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Clear Filters */}
                    {(selectedCategoryCount > 0 || selectedBrandCount > 0 || filters.minPrice || filters.maxPrice || filters.search) && (
                        <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-8 px-2 text-xs lg:text-sm">
                            Reset
                            <X className="ml-2 h-3 w-3" />
                        </Button>
                    )}

                    <div className="w-[180px] ml-auto">
                        <Select onValueChange={(val) => handleFilterChange('sort', val)}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="-createdAt">Newest First</SelectItem>
                                <SelectItem value="price">Price: Low to High</SelectItem>
                                <SelectItem value="-price">Price: High to Low</SelectItem>
                                <SelectItem value="-ratingAverage">Top Rated</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* Product List */}
            <div className="bg-background border rounded-xl shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead>Brand</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Rating</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {productsLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                                    Loading products...
                                </TableCell>
                            </TableRow>
                        ) : productsError ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-red-500">
                                    {productsError?.message}
                                </TableCell>
                            </TableRow>
                        ) : products.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                                    No products found matching your filters.
                                </TableCell>
                            </TableRow>
                        ) : (
                            products.map((product) => (
                                <TableRow
                                    key={product._id}
                                    className="hover:bg-muted/40 transition-colors cursor-pointer"
                                    onClick={() => setViewProduct(product)}
                                >
                                    <TableCell>
                                        <div className="h-12 w-12 rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                                            <img
                                                src={product.images?.[0] || "https://placehold.co/48x48?text=Product"}
                                                alt={product.title}
                                                className="h-full w-full object-cover"
                                                onError={(e) => (e.currentTarget.src = "https://placehold.co/48x48?text=IMG")}
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{product.title}</div>
                                        <div className="text-xs text-muted-foreground truncate max-w-[150px]">{product.description}</div>
                                    </TableCell>
                                    <TableCell>{product.brandId?.name || 'N/A'}</TableCell>
                                    <TableCell>{product.categoryId?.name || 'N/A'}</TableCell>
                                    <TableCell className="font-medium">₹{product.price?.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <span className="font-medium">{product.ratingAverage || 0}</span>
                                            <span className="text-xs text-muted-foreground">({product.ratingCount || 0})</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={product.isActive ? "default" : "secondary"}>
                                            {product.isActive ? "Active" : "Draft"}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <AddProductSheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen} />
            <ViewProductSheet
                open={!!viewProduct}
                onOpenChange={(open) => !open && setViewProduct(null)}
                product={viewProduct}
            />
        </div>
    );
}
