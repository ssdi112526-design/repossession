import api from "./api";

export const repoCaseService = {
  getCases: async (token, params = {}) => {
    const res = await api.get("/repo-cases", {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  getCaseById: async (id, token) => {
    const res = await api.get(`/repo-cases/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  createCase: async (payload, token) => {
    const res = await api.post("/repo-cases", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  addRemark: async (id, text, token) => {
    const res = await api.post(
      `/repo-cases/${id}/remarks`,
      { text },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  },

  uploadCasesExcel: async (formData, token) => {
    const res = await api.post("/uploads/repo-cases", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },

  getUploadBatches: async (token) => {
    const res = await api.get("/uploads", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },
};