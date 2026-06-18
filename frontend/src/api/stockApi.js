import axiosClient from "./axiosClient";

export const stockApi = {
  stockIn: (payload) => axiosClient.post("/stock/in", payload),
  stockOut: (payload) => axiosClient.post("/stock/out", payload),
  transactions: () => axiosClient.get("/stock/transactions"),
  lowStock: () => axiosClient.get("/stock/low-stock"),
};
