import api from "./axiosInstance.js";

export const getVerification = (id) => api.get(`/evaluations/${id}/verification`);
