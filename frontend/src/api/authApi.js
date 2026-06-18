import axiosClient from "./axiosClient";

export const authApi = {
  login: (email, password) => axiosClient.post("/auth/login", { email, password }),
  me: () => axiosClient.get("/auth/me"),
};
