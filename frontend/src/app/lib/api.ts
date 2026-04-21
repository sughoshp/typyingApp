// lib/apiClient.ts

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
    const BASE_URL = "http://localhost:8000/api/v1";

    // Helper to get fresh headers
    const getHeaders = () => {
        const token = localStorage.getItem("token");
        const headers = new Headers(options.headers);
        if (token) headers.set("Authorization", `Bearer ${token}`);
        if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
        return headers;
    };

    // Initial Request
    let response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: getHeaders(),
        credentials: "include"
    });

    // If 401 and not already a refresh attempt
    if (response.status === 401 && !endpoint.includes('/auth/refresh')) {

        if (isRefreshing) {
            // If a refresh is already in progress, wait for it
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then((token) => {
                return fetch(`${BASE_URL}${endpoint}`, {
                    ...options,
                    headers: getHeaders(),
                    credentials: "include"
                });
            });
        }

        isRefreshing = true;

        try {
            const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
                method: "POST",
                credentials: "include",
            });

            if (refreshRes.ok) {
                const data = await refreshRes.json();
                localStorage.setItem("token", data.access_token);

                // Process all waiting requests with the new token
                processQueue(null, data.access_token);

                // Retry the original request
                return await fetch(`${BASE_URL}${endpoint}`, {
                    ...options,
                    headers: getHeaders(),
                    credentials: "include"
                });
            } else {
                processQueue(new Error("Refresh failed"), null);
                localStorage.removeItem("token");
                window.location.href = "/login";
                return response;
            }
        } catch (err) {
            processQueue(err, null);
            return Promise.reject(err);
        } finally {
            isRefreshing = false;
        }
    }

    return response;
};