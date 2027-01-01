import axios from "axios";

// Base URL ఒక్కసారే రాసి, అన్ని API calls కి వాడుకుంటాం
const api = axios.create({
  baseURL: "https://microserviceportal-api-esf8aud2cffagkd8.westus3-01.azurewebsites.net/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor - prathi request tho automatic ga token pampadaniki
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "[object Object]") {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 3. Response Interceptor (Runs AFTER every API response)

api.interceptors.response.use(
  (response) => response.data, // Unwraps response.data directly
  (error) => {
    if (error.response && error.response.status === 401) {
      // Cookie deleted/expired -> clear local storage and redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/department-login") {
        window.location.href = "/department-login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
