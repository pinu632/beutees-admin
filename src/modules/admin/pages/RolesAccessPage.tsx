import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface RoleDefinition {
    role: string;
    description: string;
    permissions: {
        resource: string;
        access: ("read" | "write" | "delete")[];
    }[];
}

const roles: RoleDefinition[] = [
    {
        role: "admin",
        description: "Full access to all system resources and settings.",
        permissions: [
            { resource: "All Resources", access: ["read", "write", "delete"] }
        ]
    },
    {
        role: "manager",
        description: "Can manage products, orders, and view reports. Cannot manage admin users.",
        permissions: [
            { resource: "Products", access: ["read", "write", "delete"] },
            { resource: "Orders", access: ["read", "write"] },
            { resource: "Reports", access: ["read"] },
            { resource: "Users", access: ["read"] }
        ]
    },
    {
        role: "support",
        description: "Can view orders and users to assist compliance. Can manage tickets.",
        permissions: [
            { resource: "Tickets", access: ["read", "write"] },
            { resource: "Orders", access: ["read"] },
            { resource: "Users", access: ["read"] }
        ]
    },
    {
        role: "seller",
        description: "External user. Can manage own products and orders.",
        permissions: [
            { resource: "Own Operations", access: ["read", "write"] }
        ]
    }
];

const RolesAccessPage = () => {
    return (
        <div className="space-y-6 p-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Roles & Access</h1>
                <p className="text-gray-500">Overview of system roles and their permissions.</p>
            </div>

            <div className="bg-white dark:bg-card rounded-xl shadow-sm border border-gray-200 dark:border-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[150px]">Role</TableHead>
                            <TableHead className="w-[300px]">Description</TableHead>
                            <TableHead>Permissions Overview</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {roles.map((role) => (
                            <TableRow key={role.role}>
                                <TableCell>
                                    <Badge variant="outline" className="capitalize text-sm py-1 px-3">
                                        {role.role}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-gray-600">{role.description}</TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-2">
                                        {role.permissions.map((perm, idx) => (
                                            <div key={idx} className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs text-gray-700 flex items-center gap-1">
                                                <span className="font-semibold">{perm.resource}:</span>
                                                <span className="text-gray-500">{perm.access.join(", ")}</span>
                                            </div>
                                        ))}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default RolesAccessPage;
