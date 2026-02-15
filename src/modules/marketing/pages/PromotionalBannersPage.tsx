import { useQuery } from '@apollo/client/react';
import { Loader2, Search } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { GET_ALL_BANNERS } from '../graphql/queries';
import { format } from 'date-fns';

import { CreateBannerSheet } from '../components/CreateBannerSheet';

export default function PromotionalBannersPage() {
    const { data, loading, error, refetch } = useQuery<{ allBanners: any[] }>(GET_ALL_BANNERS);

    const banners = data?.allBanners || [];

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Promotional Banners</h1>
                    <p className="text-muted-foreground">
                        Manage your promotional banners and sliders.
                    </p>
                </div>
                <CreateBannerSheet onBannerCreated={refetch} />
            </div>

            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search banners..."
                        className="pl-8"
                    />
                </div>
            </div>

            <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Image</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>CTA Link</TableHead>
                            <TableHead>Colors</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Created At</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>Loading banners...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-red-500">
                                    Error loading banners: {error.message}
                                </TableCell>
                            </TableRow>
                        ) : banners.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    No banners found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            banners.map((banner: any) => (
                                <TableRow key={banner._id}>
                                    <TableCell>
                                        <div className="w-24 h-12 rounded-md overflow-hidden bg-muted">
                                            <img
                                                src={banner.imageUrl}
                                                alt={banner.title}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{banner.title}</div>
                                        {banner.description && (
                                            <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                                                {banner.description}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium">{banner.ctaText}</span>
                                            <span className="text-xs text-muted-foreground">{banner.ctaLink}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-6 h-6 rounded-full border"
                                                style={{ backgroundColor: banner.backgroundColor }}
                                                title={`Background: ${banner.backgroundColor}`}
                                            />
                                            <div
                                                className="w-6 h-6 rounded-full border"
                                                style={{ backgroundColor: banner.accentColor }}
                                                title={`Accent: ${banner.accentColor}`}
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={banner.isActive ? "default" : "secondary"}
                                            className={banner.isActive ? "bg-green-600 hover:bg-green-700" : ""}
                                        >
                                            {banner.isActive ? "Active" : "Draft"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {format(new Date(banner.createdAt), "MMM d, yyyy")}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
