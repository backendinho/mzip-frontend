import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: attach JWT token (skip for public endpoints)
api.interceptors.request.use(
  (config) => {
    // Skip Authorization header for public endpoints
    const publicEndpoints = ['auth/discord', 'auth/login', 'public/']
    const isPublicEndpoint = publicEndpoints.some(endpoint => {
      const configUrl = config.url || ''
      return configUrl.includes(endpoint) || configUrl.startsWith('/' + endpoint)
    })
    
    if (!isPublicEndpoint) {
      const token = localStorage.getItem('jwt_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor: handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('jwt_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
