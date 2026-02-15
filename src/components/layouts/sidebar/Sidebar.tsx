import {
    LayoutGrid,
    Users,
    UserCog,
    CreditCard,
    TrendingUp,
    ShoppingCart,
    Boxes,
    Wrench,
    Calendar,
    PieChart,
    Headset,
    Wallet,
    Bell,
    Settings,
    LogOut,
    ChevronRight,
    ChevronLeft,
    FileText,
    ShieldCheck
} from "lucide-react"

import { SidebarItem } from "./SidebarItem"
import { SidebarSection } from "./SidebarSection"
import { useState } from "react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useNavigate, useLocation } from "react-router-dom"
import { useAppDispatch } from "@/store/hooks"
import { logout } from "@/modules/auth/store/authSlice"

export default function Sidebar() {
    // const [active, setActive] = useState("Dashboard")
    const location = useLocation()
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const MIN_WIDTH = 75
    const [width] = useState(330)
    const [collapsed, setCollapsed] = useState(false)

    const checkActive = (path: string) => {
        return location.pathname === path
    }

    return (
        <aside
            style={{ width: collapsed ? MIN_WIDTH : width }}
            className="relative flex h-screen flex-col border-r border-border bg-sidebar transition-all duration-300"
        >
            {/* Logo */}
            <div className={cn("flex items-center gap-2 py-4 transition-all duration-300", collapsed ? "justify-center px-2" : "px-4")}>
                <img src="/assets/img/beautess.png" alt="logo" className="h-8 w-auto object-cover shrink-0" />

            </div>

            {/* Collapse Button */}
            <div className="absolute top-5 right-0 z-10 flex h-7 w-7 translate-x-1/2 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm">
                <button onClick={() => setCollapsed(!collapsed)}>
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>

            {/* Store Card */}
            <div className={cn("mx-3 mb-2 rounded-lg border", collapsed ? "p-2" : "p-3")}>
                <div className="flex items-center gap-2">
                    <ShieldCheck className="h-6 w-6 text-muted-foreground" />
                    {!collapsed && (
                        <div>
                            <p className="text-sm font-medium">My Ecommerce Store</p>
                            <p className="text-xs text-muted-foreground">
                                Admin Control Center
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-2">

                {!collapsed && <SidebarItem icon={LayoutGrid} label="Dashboard" to="/" />}

                {/* ADMIN CONTROL */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Admin Control" />}
                <SidebarItem active={checkActive("/admin/users")} isCollapsed={collapsed} icon={UserCog} label="Admin Users" to="/admin/users" />
                <SidebarItem active={checkActive("/admin/roles")} isCollapsed={collapsed} icon={Users} label="Roles & Access" to="/admin/roles" />
                <SidebarItem active={checkActive("/admin/sessions")} isCollapsed={collapsed} icon={CreditCard} label="Sessions" to="/admin/sessions" />

                {/* CUSTOMERS */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Customers" />}
                <SidebarItem active={checkActive("/users")} isCollapsed={collapsed} icon={Users} label="User List" to="/users" />
                <SidebarItem active={checkActive("/users/activity")} isCollapsed={collapsed} icon={TrendingUp} label="User Activity" to="/users/activity" />

                {/* CATALOG */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Catalog" />}
                <SidebarItem active={checkActive("/catalog/categories")} isCollapsed={collapsed} icon={Boxes} label="Categories" to="/catalog/categories" />
                <SidebarItem active={checkActive("/catalog/products")} isCollapsed={collapsed} icon={ShoppingCart} label="Products" to="/catalog/products" />
                <SidebarItem active={checkActive("/catalog/inventory")} isCollapsed={collapsed} icon={Wrench} label="Inventory" to="/catalog/inventory" />
                <SidebarItem active={checkActive("/catalog/brands")} isCollapsed={collapsed} icon={ShieldCheck} label="Brands" to="/catalog/brands" />

                {/* ORDERS */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Orders" />}
                <SidebarItem active={checkActive("/orders")} isCollapsed={collapsed} icon={Calendar} label="Order List" to="/orders" />
                <SidebarItem active={checkActive("/orders/timeline")} isCollapsed={collapsed} icon={FileText} label="Order Timeline" to="/orders/timeline" />

                {/* SHIPMENTS & RETURNS */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Logistics" />}
                <SidebarItem active={checkActive("/logistics/shipments")} isCollapsed={collapsed} icon={TrendingUp} label="Shipments" to="/logistics/shipments" />
                <SidebarItem active={checkActive("/logistics/returns")} isCollapsed={collapsed} icon={ShoppingCart} label="Returns" to="/logistics/returns" />
                <SidebarItem active={checkActive("/logistics/refunds")} isCollapsed={collapsed} icon={Wallet} label="Refunds" to="/logistics/refunds" />

                {/* SUPPORT */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Support" />}
                <SidebarItem active={checkActive("/support/tickets")} isCollapsed={collapsed} icon={Headset} label="Tickets" to="/support/tickets" />

                {/* PAYMENTS */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Payments" />}
                <SidebarItem active={checkActive("/payments/logs")} isCollapsed={collapsed} icon={CreditCard} label="Payment Logs" to="/payments/logs" />
                <SidebarItem active={checkActive("/payments/invoices")} isCollapsed={collapsed} icon={Wallet} label="Invoices" to="/payments/invoices" />
                <SidebarItem active={checkActive("/payments/credit-notes")} isCollapsed={collapsed} icon={TrendingUp} label="Credit Notes" to="/payments/credit-notes" />

                {/* MARKETING */}
                {collapsed ? <Separator className="my-2" /> : <SidebarSection title="Marketing" />}
                <SidebarItem active={checkActive("/marketing/notifications")} isCollapsed={collapsed} icon={Bell} label="Notifications" to="/marketing/notifications" />
                <SidebarItem active={checkActive("/marketing/user-campaigns")} isCollapsed={collapsed} icon={Users} label="User Campaigns" to="/marketing/user-campaigns" />
                <SidebarItem active={checkActive("/marketing/category-campaigns")} isCollapsed={collapsed} icon={Boxes} label="Category Campaigns" to="/marketing/category-campaigns" />
                <SidebarItem active={checkActive("/marketing/promotional-banners")} isCollapsed={collapsed} icon={TrendingUp} label="Promotional Banners" to="/marketing/promotional-banners" />

            </div>

            {/* Bottom */}
            <div className="border-t border-border px-2 py-3">
                <SidebarItem active={checkActive("/reports")} isCollapsed={collapsed} icon={PieChart} label="Reports" to="/reports" />
                <SidebarItem active={checkActive("/settings")} isCollapsed={collapsed} icon={Settings} label="System Settings" to="/settings" />
                <SidebarItem
                    active={false}
                    isCollapsed={collapsed}
                    icon={LogOut}
                    label="Logout"
                    onClick={() => {
                        dispatch(logout());
                        navigate('/login');
                    }}
                />
            </div>
        </aside>
    )
}
