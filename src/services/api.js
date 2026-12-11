import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Generic CRUD helpers for JSON Server collections
export const createResourceService = (resource) => ({
  getAll: async (params = {}) => {
    const { data } = await api.get(`/${resource}`, { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/${resource}/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post(`/${resource}`, payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.patch(`/${resource}/${id}`, payload);
    return data;
  },
  replace: async (id, payload) => {
    const { data } = await api.put(`/${resource}/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    await api.delete(`/${resource}/${id}`);
    return id;
  },
});

export const userService = createResourceService('users');
export const productService = createResourceService('products');
export const categoryService = createResourceService('categories');
export const cartService = createResourceService('carts');
export const wishlistService = createResourceService('wishlists');
export const orderService = createResourceService('orders');
export const paymentService = createResourceService('payments');
export const reviewService = createResourceService('reviews');
export const couponService = createResourceService('coupons');
export const addressService = createResourceService('addresses');
export const inventoryLogService = createResourceService('inventoryLogs');
export const newsletterService = createResourceService('newsletterSubscribers');

export default api;
