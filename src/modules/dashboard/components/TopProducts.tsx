import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";

const TopProducts: React.FC = () => {
    const { topProducts } = useSelector((state: RootState) => state.analytics);

    return (
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm h-full">
            <h2 className="text-lg font-bold text-foreground mb-4">Top Selling Products</h2>
            <div className="space-y-4">
                {topProducts.length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-4">No data available</p>
                ) : (
                    topProducts.map((product, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/80 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                                    {index + 1}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-foreground line-clamp-1 max-w-[200px]" title={product.name}>{product.name}</p>
                                    <p className="text-xs text-muted-foreground">Sold: {product.totalSold}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-foreground">₹{product.totalRevenue.toLocaleString()}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TopProducts;
