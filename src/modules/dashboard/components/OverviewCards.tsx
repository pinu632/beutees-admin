import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import { DollarSign, ShoppingBag, ShoppingCart, Users, Activity } from "lucide-react";

const OverviewCards: React.FC = () => {
    const { overview, loading } = useSelector((state: RootState) => state.analytics);

    if (loading && !overview) {
        return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-secondary rounded-xl"></div>
            ))}
        </div>;
    }

    const cards = [
        {
            title: "Total Revenue",
            value: overview?.totalRevenue ? `₹${overview.totalRevenue.toLocaleString()}` : "₹0",
            icon: DollarSign,
            color: "text-green-600 dark:text-green-500",
            bg: "bg-green-50 dark:bg-green-900/20",
            border: "border-green-100 dark:border-green-900/50"
        },
        {
            title: "Orders Today",
            value: overview?.ordersToday || 0,
            icon: ShoppingBag,
            color: "text-blue-600 dark:text-blue-500",
            bg: "bg-blue-50 dark:bg-blue-900/20",
            border: "border-blue-100 dark:border-blue-900/50"
        },
        {
            title: "Total Orders",
            value: overview?.totalOrders || 0,
            icon: ShoppingCart,
            color: "text-purple-600 dark:text-purple-500",
            bg: "bg-purple-50 dark:bg-purple-900/20",
            border: "border-purple-100 dark:border-purple-900/50"
        },
        {
            title: "Avg. Order Value",
            value: overview?.averageOrderValue ? `₹${overview.averageOrderValue.toLocaleString()}` : "₹0",
            icon: Activity,
            color: "text-orange-600 dark:text-orange-500",
            bg: "bg-orange-50 dark:bg-orange-900/20",
            border: "border-orange-100 dark:border-orange-900/50"
        },
        {
            title: "Pending Orders",
            value: overview?.pendingOrders || 0,
            icon: Users,
            color: "text-yellow-600 dark:text-yellow-500",
            bg: "bg-yellow-50 dark:bg-yellow-900/20",
            border: "border-yellow-100 dark:border-yellow-900/50"
        }
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {cards.map((card, index) => (
                <div key={index} className={`p-6 rounded-xl border ${card.border} bg-card shadow-sm hover:shadow-md transition-shadow`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                            <h3 className="text-2xl font-bold text-foreground mt-2">{card.value}</h3>
                        </div>
                        <div className={`p-3 rounded-lg ${card.bg}`}>
                            <card.icon className={`w-6 h-6 ${card.color}`} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default OverviewCards;
