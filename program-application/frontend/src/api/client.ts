import axios from 'axios'

// 스펙 9절: 세션 쿠키 기반. /admin 영역에서 401 시 로그인으로 리다이렉트
export const client = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

client.interceptors.response.use(
  (r) => r,
  (err) => {
    if (
      err.response?.status === 401 &&
      location.pathname.startsWith('/admin') &&
      location.pathname !== '/admin/login'
    ) {
      location.href = '/admin/login'
    }
    return Promise.reject(err)
  },
)
