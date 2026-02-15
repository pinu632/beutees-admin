import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const OrderHealth: React.FC = () => {
    const { orderHealth } = useSelector((state: RootState) => state.analytics);

    const data = orderHealth ? Object.keys(orderHealth).map(key => ({
        name: key === "null" ? "Unknown" : key,
        count: orderHealth[key]
    })) : [];

    // Filter out 0 counts if too many, or keep all? Keep all for now but maybe limit
    const activeData = data.filter(d => d.count > 0);

    const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316"]; // Tailwind colors

    return (
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
            <h2 className="text-lg font-bold text-foreground mb-4">Order Health (Status Distribution)</h2>
            <div className="h-80 w-full">
                {activeData.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        No order status data available
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={activeData}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#6B7280", fontSize: 10 }}
                                interval={0}
                                angle={-45}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#6B7280", fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)" }}
                                cursor={{ fill: "#F3F4F6" }}
                            />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                {activeData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default OrderHealth;
