import axios from "axios";

// Relative path — works automatically on any domain because the React app
// and the Laravel API are served from the same origin. No hardcoded
// localhost/production URL needed, and nothing to change between environments.
const api = axios.create({
  baseURL: "/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("auth_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
