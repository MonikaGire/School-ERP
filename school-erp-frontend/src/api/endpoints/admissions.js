import api from '@/api/axios'
export const admissionApi = {
  list: (params) => api.get('/admissions', { params }),
  get: (id) => api.get(`/admissions/${id}`),
  create: (data) => api.post('/admissions', data),
  update: (id, data) => api.put(`/admissions/${id}`, data),
  funnel: () => api.get('/admissions/funnel'),
}
