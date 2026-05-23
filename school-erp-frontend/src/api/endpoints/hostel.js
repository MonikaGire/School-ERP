import api from '@/api/axios'
export const hostelApi = {
  rooms: () => api.get('/hostel/rooms'),
  createRoom: (data) => api.post('/hostel/rooms', data),
  updateRoom: (id, data) => api.put(`/hostel/rooms/${id}`, data),
  allotments: (params) => api.get('/hostel/allotments', { params }),
  allot: (data) => api.post('/hostel/allotments', data),
  vacate: (id) => api.put(`/hostel/allotments/${id}/vacate`),
}
