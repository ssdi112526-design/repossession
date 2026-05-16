import api from "./api";

const confirmationService = {
  create: async (formData, token) => {
    const res = await api.post("/confirmations", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },

  getAll: async (token, params = {}) => {
    const res = await api.get("/confirmations", {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  review: async (id, payload, token) => {
    const res = await api.post(`/confirmations/${id}/review`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },
};

export default confirmationService;