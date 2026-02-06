import { Outlet } from "react-router-dom";

const AuthLayout = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-muted/30 w-full">
            <div className="w-full  p-8 bg-card text-card-foreground rounded-xl shadow-lg border border-border">
                <Outlet />
            </div>
        </div>
    );
};

export default AuthLayout;
