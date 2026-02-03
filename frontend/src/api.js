import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

API.interceptors.request.use((req) => {
  if (localStorage.getItem("token")) {
    req.headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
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

export const getAnalytics = () => API.get("/admin/analytics"); // Assuming admin/analytics route

export default API;