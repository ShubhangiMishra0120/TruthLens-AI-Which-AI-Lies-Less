import api from "./axiosInstance.js";

export const evaluate       = (question)  => api.post("/evaluations/evaluate", { question });
export const getHistory     = ()          => api.get("/evaluations/history");
export const getEvaluation  = (id)        => api.get(`/evaluations/${id}`);
export const getVerification = (id)       => api.get(`/evaluations/${id}/verification`);
export const getPublicStats = ()          => api.get("/evaluations/public-stats");