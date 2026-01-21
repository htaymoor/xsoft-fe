import axios from 'axios'
import type { AxiosInstance, AxiosResponse } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Response interceptor to handle common errors
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }
    )
  }

  // Generic GET request
  async get<T = any>(url: string, config?: any): Promise<T> {
    const response = await this.api.get(url, config)
    return response.data
  }

  // Generic POST request
  async post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.api.post(url, data, config)
    return response.data
  }

  // Generic PUT request
  async put<T = any>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.api.put(url, data, config)
    return response.data
  }

  // Generic PATCH request
  async patch<T = any>(url: string, data?: any, config?: any): Promise<T> {
    const response = await this.api.patch(url, data, config)
    return response.data
  }

  // Generic DELETE request
  async delete<T = any>(url: string, config?: any): Promise<T> {
    const response = await this.api.delete(url, config)
    return response.data
  }

  // Set auth token
  setAuthToken(token: string) {
    localStorage.setItem('auth_token', token)
  }

  // Clear auth token
  clearAuthToken() {
    localStorage.removeItem('auth_token')
  }

  // Get auth token
  getAuthToken(): string | null {
    return localStorage.getItem('auth_token')
  }
}

// Create and export a singleton instance
const api = new ApiService()

export default api