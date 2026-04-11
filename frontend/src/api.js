import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

API.interceptors.request.use((req) => {
  if (sessionStorage.getItem("token")) {
    req.headers.Authorization = `Bearer ${sessionStorage.getItem("token")}`;
  }
  return req;
});

export const signup = (formData) => API.post("/users/signup", formData);
export const login = (formData) => API.post("/users/login", formData);

export const createCV = (cvData) => API.post("/cvs", cvData);
export const getCVs = () => API.get("/cvs");
export const getCV = (id) => API.get(`/cvs/${id}`);
export const updateCV = (id, cvData) => API.put(`/cvs/${id}`, cvData);
export const deleteCV = (id) => API.delete(`/cvs/${id}`);

export const getAnalytics = () => API.get("/admin/analytics");
export const getUsers = (page = 1, limit = 10, search = "") =>
  API.get(`/admin/users?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`);

// Template APIs
export const createTemplate = (data) => API.post("/templates", data);
export const getTemplates = () => API.get("/templates");
export const getTemplate = (id) => API.get(`/templates/${id}`);
export const updateTemplate = (id, data) => API.put(`/templates/${id}`, data);
export const deleteTemplate = (id) => API.delete(`/templates/${id}`);
export const toggleTemplate = (id) => API.patch(`/templates/${id}/toggle`);

// AI Suggestion APIs
export const suggestSummary = (data) => API.post("/ai/suggest-summary", data);
export const suggestDescription = (data) => API.post("/ai/suggest-description", data);
export const suggestSkills = (data) => API.post("/ai/suggest-skills", data);
export const improveSection = (data) => API.post("/ai/improve-section", data);
export const scoreCV = (data) => API.post("/ai/score-cv", data);
export const scorePDF = (formData) => API.post("/ai/score-pdf", formData);

export default API;