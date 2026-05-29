import { apiFetch } from "@/api/client";
import { LoginResponse } from "@/types";

export function login(email: string, senha: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login", {
    metodo: "POST",
    corpo: { email, senha },
  });
}
