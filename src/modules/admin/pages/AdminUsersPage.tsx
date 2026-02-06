import { useEffect, useState } from "react";
import type { User } from "../services/iamService";
import type {
    ColumnDef,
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
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchUsers, toggleUserBlock, updateUserRole } from "../store/iamSlice";
import { CreateAdminSheet } from "../components/CreateAdminSheet";
import { toast } from "sonner";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const AdminUsersPage = () => {
    const dispatch = useAppDispatch();
    const { users, loading } = useAppSelector((state) => state.iam);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    useEffect(() => {
        dispatch(fetchUsers({}));
    }, [dispatch]);

    const handleToggleBlock = async (user: User) => {
        try {
            await dispatch(toggleUserBlock({ userId: user._id, isBlocked: !user.isBlocked })).unwrap();
            toast.success(`User ${user.isBlocked ? "unblocked" : "blocked"} successfully`);
        } catch (error) {
            toast.error("Failed to update user status");
        }
    };

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            await dispatch(updateUserRole({ userId, role: newRole })).unwrap();
            toast.success("User role updated successfully");
        } catch (error) {
            toast.error("Failed to update role");
        }
    }

    const columns: ColumnDef<User>[] = [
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
                const user = row.original;
                return (
                    <Select defaultValue={user.role} onValueChange={(val) => handleRoleChange(user._id, val)}>
                        <SelectTrigger className="w-[130px] h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="support">Support</SelectItem>
                            <SelectItem value="seller">Seller</SelectItem>
                            <SelectItem value="customer">Customer</SelectItem>
                        </SelectContent>
                    </Select>
                )
            }
        },
        {
            accessorKey: "isBlocked",
            header: "Status",
            cell: ({ row }) => {
                const isBlocked = row.getValue("isBlocked") as boolean;
                return (
                    <Badge
                        variant={isBlocked ? 'destructive' : 'default'}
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
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(user._id)}>
                                Copy User ID
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleToggleBlock(user)}>
                                {user.isBlocked ? "Unblock User" : "Block User"}
                            </DropdownMenuItem>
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
                    <h1 className="text-2xl font-bold text-gray-800">Admin Users</h1>
                    <p className="text-gray-500">Manage internal users and their access roles.</p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)} className="bg-gray-900 text-white hover:bg-gray-800">
                    Add Internal User
                </Button>
            </div>

            <div className="bg-white dark:bg-card rounded-xl shadow-sm border border-gray-200 dark:border-border p-6">
                {loading ? (
                    <div className="flex justify-center py-10">Loading...</div>
                ) : (
                    <DataTable columns={columns} data={users} searchKey="email" />
                )}
            </div>

            <CreateAdminSheet open={isCreateOpen} onOpenChange={setIsCreateOpen} />
        </div>
    );
};

export default AdminUsersPage;
