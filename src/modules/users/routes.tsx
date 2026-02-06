import type { RouteObject } from "react-router-dom";
import UsersListPage from "./pages/UsersListPage";
// import UserDetailPage from "./pages/UserDetailPage"; // To be created

export const userRoutes: RouteObject[] = [
    {
        path: "users",
        element: <UsersListPage />,
    },
    // {
    //     path: "users/:id",
    //     element: <UserDetailPage />,
    // }
];
