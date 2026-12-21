import axios from "axios";

const client = axios.create({ baseURL: `${import.meta.env.VITE_PAOPHIM_API || ""}/api/v1/admin/content-policy`, timeout: 20000 });
client.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
client.interceptors.response.use(response => response.data);

export default {
  getPolicy: () => client.get("/"),
  getOptions: type => client.get(`/options/${type}`),
  search: (keyword, mode) => client.get("/search", { params: { keyword, mode } }),
  block: (type, item, reason) => client.put(`/${type}/${encodeURIComponent(item.slug)}`, { name: item.name, reason }),
  unblock: (type, slug) => client.delete(`/${type}/${encodeURIComponent(slug)}`),
};
