import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Log responses and normalize network errors for easier debugging
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Helpful console logging for debugging
    /* eslint-disable no-console */
    console.error('API error:', error?.response || error.message || error);
    /* eslint-enable no-console */
    return Promise.reject(error);
  }
);

export default api;

export const loginUser = (data) => api.post('/users/login/', data).then((res) => res.data);
export const registerUser = (data) => api.post('/users/register/', data).then((res) => res.data);
export const getProfile = () => api.get('/users/profile/').then((res) => res.data);
export const updateProfile = (data) => api.patch('/users/profile/update/', data).then((res) => res.data);

export const getMotherProfile = () => api.get('/mothers/profile/').then((res) => res.data);
export const updateMotherProfile = (data) => api.patch('/mothers/profile/update/', data).then((res) => res.data);
export const getPregnancy = () => api.get('/mothers/pregnancy/').then((res) => res.data);
export const updatePregnancy = (data) => api.patch('/mothers/pregnancy/update/', data).then((res) => res.data);
export const submitCheckIn = (data) => api.post('/mothers/checkins/', data).then((res) => res.data);
export const getAllCheckIns = () => api.get('/mothers/checkins/').then((res) => res.data);
export const getCheckIns = () => api.get('/mothers/checkins/history/').then((res) => res.data);
export const getTodayCheckIn = () => api.get('/mothers/checkins/today/').then((res) => res.data);

export const getMotherDashboard = () => api.get('/healthcare/dashboard/mother/').then((res) => res.data);
export const getFchvDashboard = () => api.get('/healthcare/dashboard/fchv/').then((res) => res.data);
export const getHealthPostDashboard = () => api.get('/healthcare/dashboard/health-post/').then((res) => res.data);
export const getANCVisits = () => api.get('/healthcare/anc/').then((res) => res.data);
export const getUpcomingANC = () => api.get('/healthcare/anc/upcoming/').then((res) => res.data);
export const getFCHVMothers = () => api.get('/healthcare/fchv/mothers/').then((res) => res.data);
export const getFCHVAccess = () => api.get('/healthcare/staff/fchv-access/').then((res) => res.data);
export const updateFCHVAccess = (data) => api.patch('/healthcare/staff/fchv-access/', data).then((res) => res.data);
export const getFollowUps = () => api.get('/healthcare/followups/').then((res) => res.data);
export const createFollowUp = (data) => api.post('/healthcare/followups/', data).then((res) => res.data);
export const getHealthResources = () => api.get('/healthcare/resources/').then((res) => res.data);
export const getHealthResource = (id) => api.get(`/healthcare/resources/${id}/`).then((res) => res.data);

export const sendSOS = (data) => api.post('/notifications/sos/', data).then((res) => res.data);
export const getSOSAlerts = () => api.get('/notifications/sos/').then((res) => res.data);
export const getActiveSOS = () => api.get('/notifications/sos/active/').then((res) => res.data);
export const acknowledgeSOS = (id) => api.patch(`/notifications/sos/${id}/acknowledge/`).then((res) => res.data);
export const resolveSOS = (id) => api.patch(`/notifications/sos/${id}/resolve/`).then((res) => res.data);
export const getNotifications = () => api.get('/notifications/').then((res) => res.data);
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read/`).then((res) => res.data);
