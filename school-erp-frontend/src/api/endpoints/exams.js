import api from '@/api/axios'
export const examApi = {
  list: (params) => api.get('/exams', { params }),
  get: (id) => api.get(`/exams/${id}`),
  create: (data) => api.post('/exams', data),
  update: (id, data) => api.put(`/exams/${id}`, data),
  delete: (id) => api.delete(`/exams/${id}`),
}
export const examScheduleApi = {
  list: (params) => api.get('/exam-schedules', { params }),
  create: (data) => api.post('/exam-schedules', data),
  update: (id, data) => api.put(`/exam-schedules/${id}`, data),
}
export const marksApi = {
  bySchedule: (scheduleId) => api.get(`/marks/exam-schedule/${scheduleId}`),
  byStudent: (studentId) => api.get(`/marks/student/${studentId}`),
  bulkSave: (data) => api.post('/marks', data),
}
