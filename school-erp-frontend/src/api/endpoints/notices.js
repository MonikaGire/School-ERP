import api from '@/api/axios'
export const noticeApi = {
  list: (params) => api.get('/notices', { params }),
  get: (id) => api.get(`/notices/${id}`),
  create: (data) => api.post('/notices', data),
  update: (id, data) => api.put(`/notices/${id}`, data),
  publish: (id) => api.put(`/notices/${id}/publish`),
  delete: (id) => api.delete(`/notices/${id}`),
}
