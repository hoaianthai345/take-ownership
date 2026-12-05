import { useQuery } from "@tanstack/react-query";
import { api, type ProductQuery } from "./api";

export const useMeta = () => useQuery({ queryKey: ["meta"], queryFn: api.meta, staleTime: Infinity });
export const useProducts = (q: ProductQuery = {}) =>
  useQuery({ queryKey: ["products", q], queryFn: () => api.products(q) });
export const useProduct = (id: string) => useQuery({ queryKey: ["product", id], queryFn: () => api.product(id) });
