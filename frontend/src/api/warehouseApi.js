import axiosClient from "./axiosClient";

export const warehouseApi = {
  list: () => axiosClient.get("/warehouses"),
  create: (payload) => axiosClient.post("/warehouses", payload),
  update: (id, payload) => axiosClient.put(`/warehouses/${id}`, payload),
  remove: (id) => axiosClient.delete(`/warehouses/${id}`),
};
