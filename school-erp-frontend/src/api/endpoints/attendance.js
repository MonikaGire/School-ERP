import api from '@/api/axios'
export const attendanceApi = {
  list: (params) => api.get('/attendance', { params }),
  mark: (data) => api.post('/attendance/mark', data),
  update: (id, data) => api.put(`/attendance/${id}`, data),
  summary: (params) => api.get('/attendance/summary', { params }),
}
