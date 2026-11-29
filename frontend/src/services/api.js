import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use((config) => {
    const credentials = sessionStorage.getItem("basicAuth");

    if (credentials) {
        config.headers.Authorization = `Basic ${credentials}`;
    }

    return config;
});

export default api;