import api from "./api";

export interface CreateCampaignPayload {
    title: string;
    description?: string;
    brandId: string;
    products?: string[];
    startDate: string; // ISO Date string
    endDate: string;   // ISO Date string
    discountPercentage?: number;
    images?: string[];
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
    }
};
