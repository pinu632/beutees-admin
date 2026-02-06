
import { useEffect, useState } from "react";
import type { User } from "../types";
import { userService } from "@/services/userService";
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

const UsersListPage = () => {
    const [data, setData] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [editOpen, setEditOpen] = useState(false);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const response = await userService.getAllUsers({ role: 'customer' });
            // Handle different API response structures (array or { users: [] })
            const users = Array.isArray(response) ? response : response.users || [];
            setData(users);
        } catch (error) {
            console.error("Failed to load users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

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
                const role = row.getValue("role") as string;
                return <Badge variant="outline" className="capitalize">{role}</Badge>
            }
        },
        {
            accessorKey: "isBlocked",
            header: "Status",
            cell: ({ row }) => {
                const isBlocked = row.getValue("isBlocked") as boolean;
                return (
                    <Badge
                        variant={isBlocked ? 'destructive' : 'default'} // Red if blocked, Default (black/primary) if active
                        className="capitalize"
                    >
                        {isBlocked ? 'Blocked' : 'Active'}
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
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user.id)}>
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
                {/* <Button className="bg-gray-900 text-white hover:bg-gray-800">
                    Add User
                </Button> */}
            </div>

            <div className="bg-card rounded-xl shadow-sm border border-border p-6">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <DataTable columns={columns} data={data} searchKey="email" />
                )}
            </div>

            <EditUserSheet
                user={selectedUser}
                open={editOpen}
                onOpenChange={setEditOpen}
                onUserUpdated={loadUsers}
            />
        </div>
    );
};

export default UsersListPage;

