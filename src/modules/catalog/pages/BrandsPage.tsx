import { useEffect, useState } from "react";
import { Loader2, Search, Plus } from "lucide-react";
import { brandService, type Brand } from "@/services/brandService";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function BrandsPage() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchBrands = async () => {
        setLoading(true);
        try {
            const data = await brandService.getAllBrands();
            // Assuming the API returns the array directly as per user request example
            setBrands(Array.isArray(data) ? data : data.brands || []);
        } catch (error) {
            console.error("Failed to fetch brands", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    const filteredBrands = brands.filter(brand =>
        brand.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Brands</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your partner brands and their profiles.
                    </p>
                </div>
                {/* Placeholder for Add Brand action */}
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Brand
                </Button>
            </div>

            <div className="flex items-center space-x-2 dark:bg-neutral-950 bg-white p-2 rounded-lg border shadow-sm max-w-md">
                <Search className="w-5 h-5 text-gray-400" />
                <Input
                    placeholder="Search brands..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border-0 focus-visible:ring-0 px-2"
                />
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : filteredBrands.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed">
                    <h3 className="text-lg font-medium text-gray-900">No brands found</h3>
                    <p className="text-gray-500 mt-1">Try adjusting your search or add a new brand.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredBrands.map((brand) => (
                        <div
                            key={brand._id}
                            className="group bg-white dark:bg-teal-900 rounded-xl border hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col h-full"
                        >
                            <div className="h-48 p-6 flex items-center justify-center dark:bg-neutral-800 bg-gray-50 group-hover:bg-gray-100 transition-colors relative">
                                {brand.logo ? (
                                    <img
                                        src={brand.logo}
                                        alt={brand.name}
                                        className="max-h-full max-w-full object-contain mix-blend-multiply filter hover:brightness-110 transition-all"
                                    />
                                ) : (
                                    <div className="text-4xl font-bold text-gray-300 uppercase select-none">
                                        {brand.name.substring(0, 2)}
                                    </div>
                                )}
                            </div>

                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary dark:group-hover:text-white transition-colors">
                                    {brand.name}
                                </h3>

                                {brand.description && (
                                    <p className="text-sm text-gray-500 dark:text-gray-200 mt-2 line-clamp-2">
                                        {brand.description}
                                    </p>
                                )}

                                <div className="mt-auto pt-4 flex items-center justify-between text-xs text-gray-400 dark:text-gray-400">
                                    <span>ID: {brand._id.substring(0, 8)}...</span>
                                    {brand.isActive !== undefined && (
                                        <span className={`px-2 py-1 rounded-full ${brand.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {brand.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
