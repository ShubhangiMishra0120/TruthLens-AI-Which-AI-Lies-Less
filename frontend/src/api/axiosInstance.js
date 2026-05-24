import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Request interceptor: Add token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
    console.log(`📡 [${config.method.toUpperCase()} ${config.url}] Authorization header attached`);
  } else {
    console.log(`📡 [${config.method.toUpperCase()} ${config.url}] No token in localStorage`);
  }

  return config;
});

// Response interceptor: Log responses
api.interceptors.response.use(
  (response) => {
    console.log(`✅ [${response.config.method.toUpperCase()} ${response.config.url}] Status ${response.status}`);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(`❌ [${error.config.method.toUpperCase()} ${error.config.url}] Status ${error.response.status}:`, error.response.data);
    } else {
      console.error(`❌ Request error:`, error.message);
    }
    return Promise.reject(error);
  }
);

export default api;