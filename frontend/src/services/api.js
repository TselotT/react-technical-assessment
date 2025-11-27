import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (email, password) => 
  api.post('/auth/login', { email, password });

export const getProducts = (params = {}) => {
  const queryParams = new URLSearchParams();
  if (params.search) queryParams.append('search', params.search);
  if (params.sort) queryParams.append('sort', params.sort);
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.category) queryParams.append('category', params.category);
  
  const queryString = queryParams.toString();
  return api.get(`/products${queryString ? `?${queryString}` : ''}`);
};

export const getCategories = () => 
  api.get('/categories');

export const getProduct = (id) => 
  api.get(`/products/${id}`);

export const getCart = () => 
  api.get('/cart');

export const addToCart = (productId, quantity) => 
  api.post('/cart', { productId, quantity });

export const updateCartItem = (productId, quantity) => 
  api.put(`/cart/${productId}`, { quantity });

export const removeCartItem = (productId) => 
  api.delete(`/cart/${productId}`);

export const getProfile = () => 
  api.get('/auth/profile');

export const updateProfile = (data) => 
  api.put('/auth/profile', data);

export const createOrder = (orderData) => 
  api.post('/orders', orderData);

export const getOrders = () => 
  api.get('/orders');

export const getOrder = (id) => 
  api.get(`/orders/${id}`);

export const getReviews = (productId) => {
  const queryParams = new URLSearchParams();
  if (productId) queryParams.append('productId', productId);
  const queryString = queryParams.toString();
  return api.get(`/reviews${queryString ? `?${queryString}` : ''}`);
};

export const createReview = (reviewData) => 
  api.post('/reviews', reviewData);

export const updateReview = (reviewId, reviewData) => 
  api.put(`/reviews/${reviewId}`, reviewData);

export const deleteReview = (reviewId) => 
  api.delete(`/reviews/${reviewId}`);

export default api;

