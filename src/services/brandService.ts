import api from "./api";

export interface Brand {
    _id: string;
    name: string;
    logo?: string;
    description?: string;
    website?: string;
    isActive?: boolean;
}

export const brandService = {
    getAllBrands: async (params?: { page?: number; limit?: number; search?: string }) => {
        const response = await api.get("/brands", { params });
        return response.data; // Assuming API returns [Brand, Brand, ...] or { brands: [...] } - checking user request example it returns array directly? 
        // User said: /brands GET returns array directly. But standard in this project seems to be response.data.brands usually? 
        // I will check the user provided example: 
        // [ { _id: "...", ... } ]
        // So response.data is the array.
    },

    getBrandById: async (id: string) => {
        const response = await api.get(`/brands/${id}`);
        return response.data;
    }
};
