import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api";

export const dashboardService = {
  getPendingConfirmationsCount: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/confirmations/stats/pending-count`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getTodayActivity: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/repo-cases/stats/today-activity`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getConfirmationsCount: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/confirmations/stats/count`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getTotalCases: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/repo-cases`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { page: 1, limit: 1 },
    });
    return response.data;
  },
};
