import api from '@/api/axios'

export const academicYearApi = {
  list: () => api.get('/academic-years'),
  get: (id) => api.get(`/academic-years/${id}`),
  current: () => api.get('/academic-years/current'),
  create: (data) => api.post('/academic-years', data),
  update: (id, data) => api.put(`/academic-years/${id}`, data),
  setCurrent: (id) => api.put(`/academic-years/${id}/set-current`),
  delete: (id) => api.delete(`/academic-years/${id}`),
}

export const classApi = {
  list: () => api.get('/classes'),
  get: (id) => api.get(`/classes/${id}`),
  create: (data) => api.post('/classes', data),
  update: (id, data) => api.put(`/classes/${id}`, data),
  delete: (id) => api.delete(`/classes/${id}`),
}

export const sectionApi = {
  list: (params) => api.get('/sections', { params }),
  get: (id) => api.get(`/sections/${id}`),
  create: (data) => api.post('/sections', data),
  update: (id, data) => api.put(`/sections/${id}`, data),
  delete: (id) => api.delete(`/sections/${id}`),
}

export const subjectApi = {
  list: (params) => api.get('/subjects', { params }),
  get: (id) => api.get(`/subjects/${id}`),
  create: (data) => api.post('/subjects', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
}
