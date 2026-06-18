import axiosClient from "./axiosClient";

export const supplierApi = {
  list: () => axiosClient.get("/suppliers"),
  create: (payload) => axiosClient.post("/suppliers", payload),
  update: (id, payload) => axiosClient.put(`/suppliers/${id}`, payload),
  remove: (id) => axiosClient.delete(`/suppliers/${id}`),
};
