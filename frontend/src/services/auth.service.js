import api from "./api";

export const authService = {
  ssdiLogin: async (payload) => {
    const res = await api.post("/auth/ssdi-login", payload);
    return res.data?.data;
  },

  repoAdminLogin: async (payload) => {
    const res = await api.post("/repo-admin/login", payload);
    return res.data?.data;
  },

  repoAgentLogin: async (payload) => {
    const res = await api.post("/auth/repo-agent-login", payload);
    return res.data?.data;
  },
};