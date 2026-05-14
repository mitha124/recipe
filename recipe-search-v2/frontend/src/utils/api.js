import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: d  => API.post('/auth/register', d),
  login:    d  => API.post('/auth/login', d),
  getMe:    () => API.get('/auth/me'),
};

export const recipeAPI = {
  getAll:              p      => API.get('/recipes', { params: p }),
  getOne:              id     => API.get(`/recipes/${id}`),
  create:              fd     => API.post('/recipes', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:              (id,fd) => API.put(`/recipes/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:              id     => API.delete(`/recipes/${id}`),
  like:                id     => API.post(`/recipes/${id}/like`),
  save:                id     => API.post(`/recipes/${id}/save`),
  getPopular:          ()     => API.get('/recipes/popular'),
  searchByIngredients: ings   => API.post('/recipes/search-by-ingredients', { ingredients: ings }),
};

export const userAPI = {
  getProfile:                  id => API.get(`/users/${id}`),
  getMyProfile:                () => API.get('/users/me'),
  updateProfile:               fd => API.put('/users/me', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getNotificationSettings:     () => API.get('/notifications/settings'),
  updateNotificationSettings:  d  => API.put('/notifications/settings', d),
};

export const notificationAPI = {
  getStatus:       () => API.get('/notifications/status'),
  getMy:           () => API.get('/notifications/my'),
  getSettings:     () => API.get('/notifications/settings'),
  updateSettings:  d  => API.put('/notifications/settings', d),
  readAll:         () => API.put('/notifications/read-all'),
  readOne:         id => API.put(`/notifications/${id}/read`),
  testEmail:       () => API.post('/notifications/test-email'),
};

export default API;
