import {
    Search,
    Activity,
    Settings,
    ChevronDown,
    Menu,
    Bell,
    LogOut,
    User as UserIcon
} from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/modules/auth/store/authSlice";
import { useNavigate } from "react-router-dom";

const Topbar = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { user } = useAppSelector((state) => state.auth);

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const handleSettingsClick = () => {
        navigate("/settings");
    };

    return (
        <div className="w-full h-16 bg-background px-4 md:px-6 flex items-center justify-between gap-4 border-b border-border shadow-sm">
            {/* Left: Title */}
            <h1 className="text-xl font-semibold tracking-tight text-foreground shrink-0">
                Dashboard
            </h1>

            {/* Right: Actions & Profile */}
            <div className="flex items-center gap-2 md:gap-4 shrink-0 ml-auto">

                <div className="hidden md:flex flex-1 max-w-xl h-full my-2 rounded-full bg-muted mx-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search..."
                        className="pl-9 bg-transparent border-none rounded-full text-sm focus-visible:ring-0 placeholder:text-muted-foreground h-9 w-[280px]"
                    />
                </div>

                {/* Mobile Search Trigger */}
                <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground">
                    <Search className="h-5 w-5" />
                </Button>

                {/* Desktop Icons Group */}
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full h-9 w-9">
                        <Activity className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground rounded-full h-9 w-9 relative">
                        <div className="absolute top-2 right-2.5 h-2 w-2 bg-red-500 rounded-full border border-background"></div>
                        <Bell className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleSettingsClick} className="text-muted-foreground rounded-full h-9 w-9">
                        <Settings className="h-5 w-5" />
                    </Button>
                </div>

                {/* Separator */}
                <div className="hidden lg:block h-6 w-px bg-border mx-1"></div>

                {/* User Profile Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="pl-0 hover:bg-transparent flex items-center gap-2">
                            <Avatar className="h-8 w-8 md:h-9 md:w-9 border border-border">
                                <AvatarImage src={user?.avatar || "https://github.com/shadcn.png"} alt={user?.name} />
                                <AvatarFallback>{user?.name?.substring(0, 2).toUpperCase() || "AD"}</AvatarFallback>
                            </Avatar>

                            <div className="hidden md:flex flex-col items-start text-left">
                                <span className="text-sm font-medium text-foreground leading-none">{user?.name || "Admin User"}</span>
                                <span className="text-[11px] text-muted-foreground font-medium mt-0.5 capitalize">{user?.role || "Store Manager"}</span>
                            </div>
                            <ChevronDown className="h-3 w-3 text-muted-foreground hidden md:block" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleSettingsClick}>
                            <UserIcon className="mr-2 h-4 w-4" />
                            <span>Profile</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleSettingsClick}>
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Settings</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Log out</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile Menu Trigger */}
                <Button variant="ghost" size="icon" className="lg:hidden text-foreground">
                    <Menu className="h-6 w-6" />
                </Button>
            </div>
        </div>
    );
};

export default Topbar;
