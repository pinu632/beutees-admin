import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_BRANDS } from "../graphql/queries";
import { Loader2, Search, Plus, MoreHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function BrandsPage() {
    const { data, loading, error } = useQuery(GET_BRANDS);
    const [search, setSearch] = useState("");

    //@ts-ignore
    const brands = data?.brands || [];

    const filteredBrands = brands.filter((brand: any) =>
        brand.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-8 space-y-8 bg-muted/30 min-h-screen">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Brands</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your partner brands and their profiles.
                    </p>
                </div>
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Brand
                </Button>
            </div>

            <div className="flex items-center space-x-2 bg-background p-2 rounded-lg border shadow-sm max-w-md">
                <Search className="w-5 h-5 text-muted-foreground ml-2" />
                <Input
                    placeholder="Search brands..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border-0 focus-visible:ring-0 px-2 shadow-none"
                />
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : error ? (
                <div className="text-center py-12 bg-destructive/10 rounded-lg border border-destructive/20">
                    <h3 className="text-lg font-medium text-destructive">Error loading brands</h3>
                    <p className="text-muted-foreground mt-1">Please try again later.</p>
                </div>
            ) : filteredBrands.length === 0 ? (
                <div className="text-center py-12 bg-muted/50 rounded-lg border border-dashed">
                    <h3 className="text-lg font-medium">No brands found</h3>
                    <p className="text-muted-foreground mt-1">Try adjusting your search or add a new brand.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredBrands.map((brand: any) => (
                        <Card key={brand._id} className="group overflow-hidden hover:shadow-md transition-all duration-300 border-border/50">
                            {/* Logo Container - Always light background for logo visibility */}
                            <div className="aspect-4/3 p-8 flex items-center justify-center bg-white border-b relative">
                                {brand.logo ? (
                                    <img
                                        src={brand.logo}
                                        alt={brand.name}
                                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="text-4xl font-bold text-muted-foreground/20 uppercase select-none">
                                        {brand.name.substring(0, 2)}
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/50 backdrop-blur-sm hover:bg-white">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem>Edit Brand</DropdownMenuItem>
                                            <DropdownMenuItem>View Products</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>

                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start gap-2">
                                    <CardTitle className="text-lg truncate" title={brand.name}>{brand.name}</CardTitle>
                                    <Badge variant={brand.isActive ? "default" : "secondary"} className="shrink-0">
                                        {brand.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="line-clamp-2 min-h-[40px]">
                                    {brand.description || "No description available."}
                                </CardDescription>
                            </CardContent>
                            <CardFooter className="pt-0 text-xs text-muted-foreground border-t bg-muted/20 p-4 mt-auto">
                                <span className="font-mono">ID: {brand._id.substring(0, 8)}...</span>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
