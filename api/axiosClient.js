import axios from "axios";

const axiosClient = axios.create({
  baseURL: "https://ecommerce.routemisr.com/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token from localStorage on every request
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.token = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 (token expired / invalid) globally
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Full-page redirect so React state fully resets
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;