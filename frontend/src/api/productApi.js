import axiosClient from "./axiosClient";

export const productApi = {
  list: () => axiosClient.get("/products"),
  create: (payload) => axiosClient.post("/products", payload),
  update: (id, payload) => axiosClient.put(`/products/${id}`, payload),
  remove: (id) => axiosClient.delete(`/products/${id}`),
};
