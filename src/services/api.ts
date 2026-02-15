import axios from 'axios';

// Gateway URL - defaulting to the one provided by user but allowing env var override
const GATEWAY_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
    baseURL: GATEWAY_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor
api.interceptors.request.use(
    async (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Prevent infinite loops
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refreshToken');

                if (refreshToken) {
                    // Call refresh token endpoint
                    // Using direct axios call here to avoid circular dependency if callApi uses api instance
                    // Assuming the auth service is under 'users' microservice as per common pattern or the gateway handles it
                    // The user's example used: ${GATEWAY_URL}/users/api/v1/auth/refresh-token
                    const response = await axios.post(`${GATEWAY_URL}/users/api/v1/auth/refresh-token`, {
                        refreshToken: refreshToken,
                    });

                    if (response.status === 200 || response.status === 201) {
                        const { accessToken, refreshToken: newRefreshToken } = response.data;

                        localStorage.setItem('token', accessToken);
                        if (newRefreshToken) {
                            localStorage.setItem('refreshToken', newRefreshToken);
                        }

                        // Update the header and retry the original request
                        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                        originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;

                        return api(originalRequest);
                    }
                }
            } catch (refreshError) {
                // Handle refresh token failure (e.g., logout user)
                console.error('RefreshToken failed:', refreshError);
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
            }
        }

        return Promise.reject(error);
    }
);

export type ServiceType =
    | 'users'
    | 'products'
    | 'orders'
    | 'payments'
    | 'cart'
    | 'notifications'
    | 'sellers'
    | 'fulfillment'
    | 'inventory'
    | 'support';

/**
 * Generic function to call APIs via the Gateway
 * Constructs URL: {GATEWAY_URL}/{serviceName}/api/v1/{endpoint}
 * @param serviceName - The name of the microservice (e.g., 'users', 'products')
 * @param endpoint - The endpoint path (e.g., '/profile', '/list')
 * @param method - HTTP Method (GET, POST, PUT, DELETE)
 * @param body - Request body for POST/PUT
 */
export const callApi = async (
    serviceName: ServiceType,
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'= 'GET',
    body?: any
) => {
    // Ensure endpoint starts with /
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

    // Construct the full path appropriate for the Gateway
    // Pattern: /serviceName/api/v1/endpoint
    // The baseURL is already GATEWAY_URL, so we just need the path
    const url = `/${serviceName}/api/v1${cleanEndpoint}`;

    // console.log(`Calling API: ${method} ${GATEWAY_URL}${url}`);

    try {
        const response = await api({
            method,
            url,
            data: body,
        });
        return response.data;
    } catch (error: any) {
        throw error;
    }
};

export default api;
