import api from '@/api/axios'
export const transportApi = {
  routes: () => api.get('/transport/routes'),
  createRoute: (data) => api.post('/transport/routes', data),
  updateRoute: (id, data) => api.put(`/transport/routes/${id}`, data),
  vehicles: () => api.get('/transport/vehicles'),
  createVehicle: (data) => api.post('/transport/vehicles', data),
  updateVehicle: (id, data) => api.put(`/transport/vehicles/${id}`, data),
}
