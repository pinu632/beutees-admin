import api from "./api";

export interface CreateCampaignPayload {
    title: string;
    description?: string;
    type: "BANNER" | "COUPON" | "PRODUCT_DISCOUNT" | "CATEGORY_DISCOUNT";
    brandId?: string; // Optional as per schema implies it might not be strictly required or handled differently
    imageUrl?: string;
    discount?: {
        type: "PERCENTAGE" | "FLAT";
        value: number;
        maxDiscount?: number;
    };
    applicableProducts?: string[];
    applicableCategories?: string[];
    couponCode?: string;
    platform?: "APP" | "WEB" | "ALL" | "EMAIL" | "NOTIFICATION";
    minOrderValue?: number;
    startDate: string; // ISO Date string
    endDate: string;   // ISO Date string
    isActive?: boolean;
}

export interface Campaign {
    _id: string;
    title: string;
    description?: string;
    brandId: { _id: string; name: string; logo?: string } | string;
    products?: any[];
    startDate: string;
    endDate: string;
    discountPercentage?: number;
    images?: string[];
    isActive: boolean;
    createdAt: string;
}

export const campaignService = {
    createCampaign: async (payload: CreateCampaignPayload) => {
        const response = await api.post("/campaigns", payload);
        return response.data;
    },

    getAllCampaigns: async (params?: { page?: number; limit?: number; brandId?: string }) => {
        const response = await api.get("/campaigns", { params });
        return response.data;
    },

    getCampaignById: async (id: string) => {
        const response = await api.get(`/campaigns/${id}`);
        return response.data;
    },

    updateCampaign: async (id: string, payload: Partial<CreateCampaignPayload>) => {
        const response = await api.put(`/campaigns/${id}`, payload);
        return response.data;
    },

    deleteCampaign: async (id: string) => {
        const response = await api.delete(`/campaigns/${id}`);
        return response.data;
    },

    getActiveCampaigns: async () => {
        const response = await api.get("/campaigns/active");
        return response.data;
    },

    createBanner: async (payload: CreateBannerPayload) => {
        const response = await api.post("/banners", payload);
        return response.data;
    }
};

export interface CreateBannerPayload {
    title: string;
    description: string;
    imageUrl: string;
    imageStyle?: {
        width?: string | number;
        height?: string | number;
        objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
    };
    leftSideWidth?: string | number;
    rightSideWidth?: string | number;
    ctaText: string;
    ctaLink: string;
    backgroundColor?: string;
    accentColor?: string;
    priority?: number;
    isActive?: boolean;
    expireDate?: string;
}
