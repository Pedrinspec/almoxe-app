import { apiFetch } from "@/api/client";
import { Produto } from "@/types";

export function listarProdutos(token: string): Promise<Produto[]> {
  return apiFetch<Produto[]>("/produtos", { token });
}
