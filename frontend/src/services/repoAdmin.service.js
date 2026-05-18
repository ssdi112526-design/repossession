import api from "./api";

const repoAdminService = {
  getMyCompany: async (token) => {
    const res = await api.get("/repo-admin/company", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  getDashboard: async (token) => {
    const res = await api.get("/repo-admin/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  getSubscription: async (token) => {
    const res = await api.get("/repo-admin/subscription", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },
};

export default repoAdminService;
