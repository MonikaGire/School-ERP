import api from '@/api/axios'
export const hrApi = {
  getAttendance: (params) => api.get('/hr/attendance', { params }),
  markAttendance: (data) => api.post('/hr/attendance/mark', data),
  getLeaves: (params) => api.get('/hr/leaves', { params }),
  applyLeave: (data) => api.post('/hr/leaves', data),
  approveLeave: (id, data) => api.put(`/hr/leaves/${id}/approve`, data),
  getSalary: (params) => api.get('/hr/salary', { params }),
  generateSalary: (data) => api.post('/hr/salary/generate', data),
  paySalary: (id) => api.put(`/hr/salary/${id}/pay`),
}
