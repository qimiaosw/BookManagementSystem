
import axios from 'axios'

const service = axios.create({
  baseURL: 'http://localhost:8089', // 后端接口地址
  timeout: 5000
})

export const getCategoryStatsApi = () => {
  return service.get('/api/reception/books/category-stats')
}

export const getPriceDistributionApi = () => {
  return service.get('/api/reception/books/price-distribution')
}

export const getAllBooksApi = () => {
  return service.get('/api/reception/books/')
}
