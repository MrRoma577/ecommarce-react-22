import axiosClient from "../api/axiosClient";

export const getProducts = (params = {}) =>
  axiosClient.get("/products", { params }).then((r) => r.data);

export const getProductById = (id) =>
  axiosClient.get(`/products/${id}`).then((r) => r.data);

export const getCategories = () =>
  axiosClient.get("/categories").then((r) => r.data);

export const getCategoryById = (id) =>
  axiosClient.get(`/categories/${id}`).then((r) => r.data);

export const getBrands = () =>
  axiosClient.get("/brands").then((r) => r.data);

export const getBrandById = (id) =>
  axiosClient.get(`/brands/${id}`).then((r) => r.data);