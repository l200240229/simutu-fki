import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('fki_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/login', { email, password });
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/me');
    return res.data;
  },
  changePassword: async (newPassword, email) => {
    const res = await api.post('/change-password', { new_password: newPassword, email });
    return res.data;
  },
  logout: async () => {
    const res = await api.post('/logout');
    return res.data;
  },
};

export const periodService = {
  getAll: async () => {
    const res = await api.get('/v1/academic-periods');
    return res.data;
  },
  getActive: async () => {
    const res = await api.get('/v1/academic-periods/active');
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/v1/academic-periods', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/v1/academic-periods/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/academic-periods/${id}`);
    return res.data;
  },
};

export const evaluationService = {
  getAll: async (params = {}) => {
    const res = await api.get('/v1/evaluations', { params });
    return res.data;
  },
  getSummary: async (periodId) => {
    const res = await api.get('/v1/evaluations/summary', { params: { academic_period_id: periodId } });
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/v1/evaluations', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/v1/evaluations/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/evaluations/${id}`);
    return res.data;
  },
};

export const followUpService = {
  getAll: async (params = {}) => {
    const res = await api.get('/v1/follow-ups', { params });
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/v1/follow-ups', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/v1/follow-ups/${id}`, data);
    return res.data;
  },
  verify: async (id, data) => {
    const res = await api.post(`/v1/follow-ups/${id}/verify`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/follow-ups/${id}`);
    return res.data;
  },
};

export const reportService = {
  getAll: async (params = {}) => {
    const res = await api.get('/v1/reports', { params });
    return res.data;
  },
  getDetail: async (id) => {
    const res = await api.get(`/v1/reports/${id}`);
    return res.data;
  },
  generate: async (data) => {
    const res = await api.post('/v1/reports', data);
    return res.data;
  },
  updateStatus: async (id, data) => {
    const res = await api.post(`/v1/reports/${id}/status`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/reports/${id}`);
    return res.data;
  },
};

export const integrationService = {
  getAll: async () => {
    const res = await api.get('/v1/integrations');
    return res.data;
  },
  sync: async (id) => {
    const res = await api.post(`/v1/integrations/${id}/sync`);
    return res.data;
  },
  testConnection: async (id) => {
    const res = await api.post(`/v1/integrations/${id}/test`);
    return res.data;
  },
  syncLecturersFromWebsite: async () => {
    const res = await api.post('/v1/sync/lecturers');
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/v1/integrations', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/v1/integrations/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/integrations/${id}`);
    return res.data;
  },
};

export const classLectureService = {
  getAll: async (params = {}) => {
    const res = await api.get('/v1/lectures', { params });
    return res.data;
  },
  getSummary: async (periodId) => {
    const res = await api.get('/v1/lectures/summary', { params: { academic_period_id: periodId } });
    return res.data;
  },
  syncStar: async () => {
    const res = await api.post('/v1/lectures/sync-star');
    return res.data;
  },
  importExcel: async (data) => {
    const res = await api.post('/v1/lectures/import-excel', data);
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/v1/lectures', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/v1/lectures/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/lectures/${id}`);
    return res.data;
  },
};

export const userService = {
  getAll: async (params = {}) => {
    const res = await api.get('/v1/users', { params });
    return res.data;
  },
  create: async (data) => {
    const res = await api.post('/v1/users', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await api.put(`/v1/users/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/v1/users/${id}`);
    return res.data;
  },
};

export default api;
