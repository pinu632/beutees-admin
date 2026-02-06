import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const CustomerInsights: React.FC = () => {
    const { customerInsights } = useSelector((state: RootState) => state.analytics);

    const data = customerInsights ? [
        { name: "New Customers", value: customerInsights.newCustomers },
        { name: "Returning Customers", value: customerInsights.returningCustomers }
    ] : [];

    const COLORS = ["#10B981", "#3B82F6"]; // Green, Blue

    const hasData = data.some(item => item.value > 0);

    return (
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm h-full">
            <h2 className="text-lg font-bold text-foreground mb-4">Customer Insights</h2>
            <div className="h-64 w-full">
                {!hasData ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        No customer data available
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default CustomerInsights;
