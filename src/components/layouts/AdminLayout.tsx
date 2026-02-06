import { Outlet } from "react-router-dom"
import Sidebar from "./sidebar/Sidebar"
import Topbar from "./topbar/Topbar"

export default function AdminLayout() {
    return (
        <div className="flex h-screen w-full bg-background">
            <Sidebar />
            <div className="w-full h-screen flex flex-col overflow-hidden">
                <Topbar />
                <main className="flex-1 overflow-auto bg-muted/20">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
