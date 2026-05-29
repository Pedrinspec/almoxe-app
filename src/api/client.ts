import { API_BASE_URL } from "@/config";

interface ApiOptions {
  metodo?: "GET" | "POST" | "PUT" | "DELETE";
  corpo?: unknown;
  token?: string | null;
}

// Wrapper único sobre fetch: monta a URL, injeta o Bearer token quando houver,
// serializa/desserializa JSON e traduz o ErrorResponse do backend em Error.
export async function apiFetch<T>(path: string, opcoes: ApiOptions = {}): Promise<T> {
  const { metodo = "GET", corpo, token } = opcoes;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const resposta = await fetch(`${API_BASE_URL}${path}`, {
    method: metodo,
    headers,
    body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
  });

  if (!resposta.ok) {
    let mensagem = `Erro ${resposta.status}`;
    try {
      const erro = await resposta.json();
      if (Array.isArray(erro?.details) && erro.details.length > 0) {
        mensagem = erro.details.join(" ");
      } else if (erro?.title) {
        mensagem = erro.title;
      }
    } catch {
      // resposta sem corpo JSON; mantém a mensagem genérica
    }
    throw new Error(mensagem);
  }

  if (resposta.status === 204) {
    return undefined as T;
  }
  return (await resposta.json()) as T;
}
