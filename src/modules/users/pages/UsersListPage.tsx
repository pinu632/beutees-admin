
import { useState } from "react";
import type { User } from "../types";
import {
    type ColumnDef,
} from "@tanstack/react-table";
import { DataTable } from "@/components/shared/DataTable";
import { MoreHorizontal, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { EditUserSheet } from "../components/EditUserSheet";
import { useQuery } from "@apollo/client/react";
import { GET_CUSTOMERS } from "../graphql/queries";

const UsersListPage = () => {
    const { data: queryData, loading, error, refetch } = useQuery(GET_CUSTOMERS);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [editOpen, setEditOpen] = useState(false);

    //@ts-ignore
    const users = queryData?.users || [];

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setEditOpen(true);
    };

    const columns: ColumnDef<User>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value: any) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value: any) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
        },
        {
            accessorKey: "email",
            header: "Email",
        },
        {
            accessorKey: "role",
            header: "Role",
            cell: ({ row }) => {
                return (
                    <Badge variant="outline" className="capitalize">
                        {row.original.role}
                    </Badge>
                )
            }
        },
        {
            accessorKey: "isEmailVerified",
            header: "Verified",
            cell: ({ row }) => {
                const isVerified = row.getValue("isEmailVerified") as boolean;
                return (
                    <Badge
                        variant={isVerified ? 'default' : 'secondary'}
                        className={isVerified ? "bg-green-600 hover:bg-green-700" : ""}
                    >
                        {isVerified ? 'Verified' : 'Pending'}
                    </Badge>
                )
            }
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const user = row.original;

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user._id)}>
                                Copy User ID
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleEditUser(user)}>
                                Edit user
                            </DropdownMenuItem>
                            <DropdownMenuItem>View details</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <div className="space-y-6 p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Customers</h1>
                    <p className="text-muted-foreground">Manage your registered customers.</p>
                </div>
            </div>

            <div className="bg-card rounded-xl shadow-sm border border-border p-6">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                ) : error ? (
                    <div className="text-center text-red-500 py-10">
                        Error loading customers: {error.message}
                    </div>
                ) : (
                    <DataTable columns={columns} data={users} searchKey="email" />
                )}
            </div>

            <EditUserSheet
                user={selectedUser}
                open={editOpen}
                onOpenChange={setEditOpen}
                onUserUpdated={refetch}
            />
        </div>
    );
};

export default UsersListPage;
