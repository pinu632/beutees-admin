import api from "../../../services/api";

export const fetchOverviewData = async () => {
    const response = await api.get("/analytics/overview");
    return response.data;
};

export const fetchSalesAnalytics = async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const response = await api.get(`/analytics/sales?${params.toString()}`);
    return response.data;
};

export const fetchProductAnalytics = async () => {
    const response = await api.get("/analytics/products");
    return response.data;
};

export const fetchCustomerAnalytics = async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);
    const response = await api.get(`/analytics/customers?${params.toString()}`);
    return response.data;
};

export const fetchOrderAnalytics = async () => {
    const response = await api.get("/analytics/orders");
    return response.data;
};
