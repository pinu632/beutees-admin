import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../store/store";
import {
    fetchOverview,
    fetchSales,
    fetchTopProducts,
    fetchCustomerInsights,
    fetchOrderHealth,
} from "../../analytics/store/analyticsSlice";
import OverviewCards from "../components/OverviewCards";
import SalesChart from "../components/SalesChart";
import TopProducts from "../components/TopProducts";
import CustomerInsights from "../components/CustomerInsights";
import OrderHealth from "../components/OrderHealth";
import { Calendar } from "lucide-react";

const DashboardPage: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        dispatch(fetchOverview());
        dispatch(fetchSales({ startDate, endDate }));
        dispatch(fetchTopProducts());
        dispatch(fetchCustomerInsights({ startDate, endDate }));
        dispatch(fetchOrderHealth());
    }, [dispatch, startDate, endDate]);



    return (
        <div className="p-6 space-y-6 bg-muted/20 min-h-screen">
            <div className="flex flex-col md:flex-row justify-between items-center bg-card p-4 rounded-xl shadow-sm border border-border">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Overview of store performance and insights
                    </p>
                </div>
                <div className="flex items-center gap-4 mt-4 md:mt-0">
                    <div className="flex items-center gap-2 bg-muted/50 px-3 py-2 rounded-lg border border-border">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <input
                            type="date"
                            className="bg-transparent text-sm outline-none text-foreground"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                        <span className="text-muted-foreground">-</span>
                        <input
                            type="date"
                            className="bg-transparent text-sm outline-none text-foreground"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <OverviewCards />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SalesChart />
                <OrderHealth />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TopProducts />
                <CustomerInsights />
            </div>
        </div>
    );
};

export default DashboardPage;
