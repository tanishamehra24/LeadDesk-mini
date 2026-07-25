import axios from "axios";

const API = axios.create({
  baseURL: "https://leaddesk-mini-1-49zz.onrender.com",
  headers: {"Content-Type": "application/json"},
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error);
  },
);

export default API;

export const submitLead = (data) => API.post("/leads", data);
export const login = (data) => API.post("/auth/login", data);
export const getLeads = (params) => API.get("/leads", { params });
export const updateStatus = (id, status) => API.patch(`/leads/${id}/status`, {status});
